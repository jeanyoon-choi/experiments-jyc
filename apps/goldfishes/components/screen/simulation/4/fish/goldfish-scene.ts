// The goldfish body of Goldfishes' screen/tech-eyes/1 (rendering/goldfish-scene.ts),
// copied without its traces, target lines and approach rings: instanced
// parts under a top-locked orthographic camera, on a transparent canvas laid
// over the raft. Field coordinates are CSS px. Created only once fish are asked for.
//
// For a thousand fish the drawing is done cheaply:
// each part's matrix is written straight into its instance buffer, only the
// fish there are uploaded, the body and fin colours are uploaded once for all
// their parts, and the parts' geometry is as fine as the fish's size on
// screen can show (LEVELS: below LIGHT_SCALE the outline differs from the full
// geometry's by under 0.15 px), its vertices shared. Each fish's colour is
// worked out again only when what it comes from changes (goldfish-look.ts).

import * as THREE from "three";
import { LEVELS, LIGHT_SCALE, partsOf } from "./goldfish-geometry.ts";
import { LookColours, newLook, type Look } from "./goldfish-look.ts";
import { LIFE_OFF, sinkRoll, type LifeParameters } from "./lifecycle.ts";
import { MAX_FISH, type Fish } from "./model.ts";
import { FISH_PALETTES, type FishPaletteId } from "./palettes.ts";
import { localMatrix, place } from "./part-matrix.ts";


export class GoldfishScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 1, 20_000);
  private readonly bodyMaterial = new THREE.MeshStandardMaterial({ color: "#cf741c", emissive: "#cf741c", emissiveIntensity: 0.035, roughness: 0.27, metalness: 0.055 });
  private readonly finMaterial = new THREE.MeshStandardMaterial({ color: "#e7b365", emissive: "#e7b365", emissiveIntensity: 0.035, roughness: 0.4, transparent: true, opacity: 0.72, depthWrite: true, side: THREE.DoubleSide });
  private readonly eyeMaterial = new THREE.MeshStandardMaterial({ color: "#050403", roughness: 0.045, metalness: 0.025 });
  /** body, peduncle, tail, dorsal fin, left fin, right fin, left eye, right eye. */
  private readonly meshes: readonly THREE.InstancedMesh[];
  /** Their instance matrices' arrays, in the same order (the buffers are never replaced). */
  private readonly matrices: readonly Float32Array[];
  /** Each level's geometry, built when first drawn, and the level drawn now. */
  private readonly levels: Partial<Record<keyof typeof LEVELS, THREE.BufferGeometry[]>> = {};
  private level: keyof typeof LEVELS | null = null;
  /** Colours per fish, one buffer for the body's parts and one for the fins'. */
  private readonly bodyColours = new THREE.InstancedBufferAttribute(new Float32Array(MAX_FISH * 3).fill(1), 3);
  private readonly finColours = new THREE.InstancedBufferAttribute(new Float32Array(MAX_FISH * 3).fill(1), 3);
  private readonly colourBuffers = [this.bodyColours, this.finColours] as const;
  /** Scratch matrices: the fish's own, and a moving part's on it. */
  private readonly root = new Float64Array(16);
  private readonly local = new Float64Array(16);
  /** Parts that never move on the body: their local matrices, composed once. */
  private readonly fixedParts = {
    peduncle: localMatrix(new Float64Array(16), -5.35, 0, 0, 0, 0, 0, 1, 1.08, 1.12),
    dorsalFin: localMatrix(new Float64Array(16), -0.9, 2.75, 0, 0.08, 0, 0, 1, 0.95, 1),
    leftEye: localMatrix(new Float64Array(16), 3.85, 2.1, 2.45, 0, 0, 0, 2, 2, 2),
    rightEye: localMatrix(new Float64Array(16), 3.85, 2.1, -2.45, 0, 0, 0, 2, 2, 2),
  };
  /** Each fish's tail-beat phase, colour and the frame it was last drawn, by its seed (fish come and go, so their order does not hold). */
  private readonly looks = new Map<number, Look>();
  private frame = 0;
  /** Counts the palettes set: a Look of another epoch holds another palette's colours. */
  private epoch = 0;
  /** Each fish's colours, worked out when what they come from changes (goldfish-look.ts). */
  private readonly colours = new LookColours();
  private palette: FishPaletteId | undefined;
  private width = 1;
  private height = 1;
  private shownCount = -1;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, canvas, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x000000, 0);
    this.scene.add(new THREE.HemisphereLight("#d7e0ff", "#11141d", 1.55));
    const light = new THREE.DirectionalLight("#ffd6a0", 2.15);
    light.position.set(-0.35, 1, 0.55);
    this.scene.add(light);
    const geometry = this.geometryOf("full");
    const materials = [this.bodyMaterial, this.bodyMaterial, this.finMaterial, this.finMaterial, this.finMaterial, this.finMaterial, this.eyeMaterial, this.eyeMaterial];
    this.level = "full";
    this.bodyColours.setUsage(THREE.DynamicDrawUsage);
    this.finColours.setUsage(THREE.DynamicDrawUsage);
    this.meshes = materials.map((material, part) => {
      const mesh = new THREE.InstancedMesh(geometry[part]!, material, MAX_FISH);
      mesh.count = 0;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      // Body and peduncle share the body's colours, the four fins the fins'; the eyes have none.
      if (part < 2) mesh.instanceColor = this.bodyColours;
      else if (part < 6) mesh.instanceColor = this.finColours;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      return mesh;
    });
    this.matrices = this.meshes.map((mesh) => mesh.instanceMatrix.array as Float32Array);
  }

  private geometryOf(level: keyof typeof LEVELS) {
    return (this.levels[level] ??= partsOf(LEVELS[level]));
  }

  /** The fish's size on screen picks the geometry: the light level wherever it cannot be told from the full one. */
  private setLevel(scale: number) {
    const level = scale <= LIGHT_SCALE ? "light" : "full";
    if (level === this.level) return;
    this.level = level;
    const geometry = this.geometryOf(level);
    this.meshes.forEach((mesh, part) => {
      mesh.geometry = geometry[part]!;
    });
  }

  /** Drawn at CSS resolution, as tech-eyes/1 draws its fish (pixel ratio 1). */
  setSize(width: number, height: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.left = -this.width / 2;
    this.camera.right = this.width / 2;
    this.camera.top = this.height / 2;
    this.camera.bottom = -this.height / 2;
    const distance = Math.max(this.width, this.height) * 1.1;
    this.camera.position.set(0, distance, 0);
    this.camera.up.set(0, 0, -1);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();
    this.shownCount = -1;
  }

  render(
    fish: readonly Fish[],
    elapsedSeconds: number,
    deltaSeconds: number,
    scale: number,
    palette: FishPaletteId,
    life: LifeParameters = LIFE_OFF,
  ) {
    const count = Math.min(MAX_FISH, fish.length);
    // Nothing to draw and nothing drawn: leave the cleared canvas alone.
    if (count === 0 && this.shownCount === 0) return;
    this.setMaterials(palette);
    this.setLevel(scale);
    const matrices = this.matrices;
    const body = matrices[0]!;
    const peduncle = matrices[1]!;
    const tail = matrices[2]!;
    const dorsalFin = matrices[3]!;
    const leftFin = matrices[4]!;
    const rightFin = matrices[5]!;
    const leftEye = matrices[6]!;
    const rightEye = matrices[7]!;
    for (const mesh of this.meshes) if (mesh.count !== count) mesh.count = count;
    const bodyColours = this.bodyColours.array as Float32Array;
    const finColours = this.finColours.array as Float32Array;
    const { root, local, fixedParts, epoch } = this;
    const tinting = life.tint >= 0.5;
    this.frame += 1;
    for (let index = 0; index < count; index += 1) {
      const agent = fish[index]!;
      const id = Math.floor(agent.seed);
      const sinking = agent.life.dying;
      const speed = Math.hypot(agent.vx, agent.vy);
      // A sinking fish's tail is still: its beat stops where it was and settles straight.
      let beat = this.looks.get(id);
      if (!beat) this.looks.set(id, (beat = newLook(id)));
      if (!sinking) beat.phase = THREE.MathUtils.euclideanModulo(beat.phase + deltaSeconds * (5.2 + speed * 0.018), Math.PI * 2);
      beat.frame = this.frame;
      const phase = beat.phase;
      const settle = sinking ? Math.max(0, 1 - agent.life.dyingTime / 0.3) : 1;
      const tailAngle = Math.sin(phase) * 0.38 * settle;
      // The fish's own matrix: where it is, its heading (Euler YXZ: heading, then the roll of a falling body), its size.
      const bob = sinking ? 0 : Math.sin(elapsedSeconds * 0.55 + index * 2.173) * 1.2;
      const roll = sinkRoll(agent.life);
      const ca = Math.cos(roll);
      const sa = Math.sin(roll);
      const cb = Math.cos(-agent.facing);
      const sb = Math.sin(-agent.facing);
      root[0] = cb * scale;
      root[1] = 0;
      root[2] = -sb * scale;
      root[4] = sb * sa * scale;
      root[5] = ca * scale;
      root[6] = cb * sa * scale;
      root[8] = sb * ca * scale;
      root[9] = -sa * scale;
      root[10] = cb * ca * scale;
      root[12] = agent.x - this.width / 2;
      root[13] = 10 + bob;
      root[14] = agent.y - this.height / 2;
      root[15] = 1;
      const at = index * 16;
      const pulse = sinking ? 1 : 1 + Math.sin(phase * 0.5) * 0.016;
      place(body, at, root, localMatrix(local, 0.15, 0, 0, 0, 0, 0, 5.65 * pulse, 3.38, 2.72));
      place(peduncle, at, root, fixedParts.peduncle);
      place(tail, at, root, localMatrix(local, -6.05, 0, 0, index % 2 ? -0.58 : 0.58, tailAngle, 0, 1, 1, 1));
      place(dorsalFin, at, root, fixedParts.dorsalFin);
      place(leftFin, at, root, localMatrix(local, 1.25, -0.1, 2.28, 0.8 + tailAngle * 0.18, -0.12, -0.3, 0.88, 0.68, 0.84));
      place(rightFin, at, root, localMatrix(local, 1.25, -0.1, -2.28, -0.8 - tailAngle * 0.18, 0.12, -0.3, 0.88, 0.68, 0.84));
      place(leftEye, at, root, fixedParts.leftEye);
      place(rightEye, at, root, fixedParts.rightEye);
      this.colours.update(beat, id, agent.life, life, palette, epoch, tinting);
      // Written every frame all the same: a fish's slot shifts when others leave.
      const slot = index * 3;
      bodyColours[slot] = beat.bodyR;
      bodyColours[slot + 1] = beat.bodyG;
      bodyColours[slot + 2] = beat.bodyB;
      finColours[slot] = beat.finR;
      finColours[slot + 1] = beat.finG;
      finColours[slot + 2] = beat.finB;
    }
    // Fish that are gone: forgotten now and then, not every frame.
    if (this.frame % 120 === 0) for (const [id, beat] of this.looks) if (beat.frame !== this.frame) this.looks.delete(id);
    // Only the fish there are go to the GPU.
    for (const mesh of this.meshes) {
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0, Math.max(1, count) * 16);
      mesh.instanceMatrix.needsUpdate = true;
    }
    for (const colours of this.colourBuffers) {
      colours.clearUpdateRanges();
      colours.addUpdateRange(0, Math.max(1, count) * 3);
      colours.needsUpdate = true;
    }
    this.renderer.render(this.scene, this.camera);
    this.shownCount = count;
  }

  /** Waits for the GPU to finish this canvas's last frame (measurement only). */
  sync() {
    const gl = this.renderer.getContext();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.syncPixel);
  }

  private readonly syncPixel = new Uint8Array(4);

  dispose() {
    const geometries = new Set<THREE.BufferGeometry>();
    for (const parts of Object.values(this.levels)) for (const geometry of parts) geometries.add(geometry);
    for (const geometry of geometries) geometry.dispose();
    for (const mesh of this.meshes) mesh.dispose();
    this.bodyMaterial.dispose();
    this.finMaterial.dispose();
    this.eyeMaterial.dispose();
    this.renderer.dispose();
  }


  /**
   * Colours travel per instance, set every frame from each fish's life (the
   * materials stay white); the palette's own colour sets only the materials'
   * faint emissive glow.
   */
  private setMaterials(id: FishPaletteId) {
    if (this.palette === id) return;
    this.palette = id;
    this.epoch += 1;
    const palette = FISH_PALETTES[id];
    this.bodyMaterial.color.set("#ffffff");
    this.bodyMaterial.emissive.set(palette.body);
    this.finMaterial.color.set("#ffffff");
    this.finMaterial.emissive.set(palette.fin);
  }
}
