import * as THREE from "three";
import { createPager } from "./pager";
import { TREE_RADIUS, TREE_TOP, plantTree } from "./tree";

// Whose head fills the tree, reel after reel, round and round. Each is a cut-out photograph (credits
// in public/images/christmas-tree/license.txt) and the same photograph as a relief head. The
// reliefs are all one mesh, built by build-model.mjs: the same points and triangles, each point at its
// own place on each head. Raise ?v= when the build's output changes.
export const FACES = [
  { id: "zuckerberg", name: "마크 저커버그", image: "/images/christmas-tree/zuckerberg.webp" },
  { id: "kim", name: "김정은", image: "/images/christmas-tree/kim.webp" },
  { id: "trump", name: "도널드 트럼프", image: "/images/christmas-tree/trump.webp" },
  { id: "musk", name: "일론 머스크", image: "/images/christmas-tree/musk.webp" },
] as const;
export type FaceId = (typeof FACES)[number]["id"];
export const faceOf = (reel: number) => FACES[reel % FACES.length];
const HEADS_URL = "/3d/christmas-tree/morph.json?v=3";
const MAX_DPR = 2;
// Resolution governor, as in /1: when frames keep running late the canvas drops a step and stays there.
const SLOW_MS = 22; // a frame later than this missed 60 Hz
const WINDOW = 45; // frames judged together
const SLOW_SHARE = 0.4;
const DPR_STEP = 0.85;
const MIN_DPR = 1.25;
const TURN_RATE = 0.28; // rad/s, left alone
const RESUME_MS = 2500;
const FOV = 30;
const TOPPER = 0.17; // height of the head at the top, where the star goes
const ELEVATION = 0.1; // rad, the camera's place: looking slightly down
const SLOP = 10; // px before a touch becomes a drag, as the pager counts it

type Heads = { indices: number[]; inner: number[]; faces: Record<FaceId, { positions: number[]; uvs: number[]; jaws: number[] }> };
type Shape = { position: THREE.BufferAttribute; normal: THREE.BufferAttribute; uv: THREE.BufferAttribute; jaw: THREE.BufferAttribute; texture: THREE.Texture };

export type TreeHooks = {
  /** The feed has come to rest on this reel. */
  onLive: (reel: number) => void;
  /** The mouth that sings what is heard at this moment: how wide open (0 to 1), and how round (1 an O, −1 spread wide). */
  mouth: () => { open: number; round: number };
};

/**
 * `mount` takes the canvas; `host` is the feed's viewport and `track` slides inside it, one page a
 * reel. The tree does not slide with the pages: where the feed stands between two reels is how far
 * every head has turned from the one reel's face into the next one's.
 */
export function createTree(mount: HTMLElement, host: HTMLElement, track: HTMLElement, hooks: TreeHooks) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  let ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  const minRatio = Math.min(ratio, MIN_DPR);
  renderer.setPixelRatio(ratio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  mount.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#000");
  // One hard light fixed in the room and little else: noses, brows and cheeks shade themselves, and
  // each head passes from lit to dark as the tree carries it round.
  const key = new THREE.DirectionalLight("#ffffff", 3.1);
  key.position.set(-0.8, 0.7, 1);
  const sky = new THREE.HemisphereLight("#ffffff", "#2a2a2a", 0.85);
  scene.add(key, sky);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 20);
  const top = TREE_TOP + TOPPER * 0.8;
  const middle = top / 2;

  // The backs show from above, from under the boughs and behind the one at the top.
  // Every vertex has two places, two normals and two places in two photographs: the head of the reel
  // above (the built-in position, normal, uv and map) and of the reel below (the …B ones). `morph`
  // is how far the head has gone from the first to the second: its shape moves and its skin dissolves.
  // `sing` opens the mouth and `purse` rounds it: each point moves by its head's own jaw (y and z by
  // the opening, x by the rounding), and what lies inside the ring of the inner lip (inner = 1 at all
  // three corners of a triangle only there) goes dark. No two heads open quite as wide.
  const morph = { value: 0 };
  const sing = { value: 0 };
  const purse = { value: 0 };
  const mapB = { value: null as THREE.Texture | null };
  const material = new THREE.MeshLambertMaterial({ alphaTest: 0.5, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.headMorph = morph;
    shader.uniforms.mapB = mapB;
    shader.uniforms.sing = sing;
    shader.uniforms.purse = purse;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 positionB;\nattribute vec3 normalB;\nattribute vec2 uvB;\nattribute vec3 jaw;\nattribute vec3 jawB;\nattribute float inner;\nuniform float headMorph;\nuniform float sing;\nuniform float purse;\nvarying vec2 vUvB;\nvarying float vInner;")
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(mix(normal, normalB, headMorph));")
      .replace("#include <begin_vertex>", "#ifdef USE_INSTANCING\nfloat own = 0.8 + 0.4 * fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453);\n#else\nfloat own = 1.0;\n#endif\nvec3 voice = vec3(purse, sing * own, sing * own);\nvec3 transformed = mix(position + jaw * voice, positionB + jawB * voice, headMorph);\nvUvB = uvB;\nvInner = inner;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D mapB;\nuniform float headMorph;\nuniform float sing;\nvarying vec2 vUvB;\nvarying float vInner;")
      .replace("#include <map_fragment>", "diffuseColor *= mix(texture2D(map, vMapUv), texture2D(mapB, vUvB), headMorph);\ndiffuseColor.rgb *= 1.0 - 0.9 * pow(vInner, 4.0) * smoothstep(0.0, 0.25, sing);");
  };

  const tree = new THREE.Group();
  const topper = new THREE.Group();
  topper.position.set(0, TREE_TOP + TOPPER * 0.3, 0);
  scene.add(tree, topper);

  // every head is one instance of the same relief; where each sits does not depend on whose it is
  const leaves = plantTree();
  const placement = new THREE.InstancedBufferAttribute(new Float32Array(leaves.length * 16), 16);
  {
    const matrix = new THREE.Matrix4();
    const basis = new THREE.Matrix4();
    const tip = new THREE.Matrix4();
    const roll = new THREE.Matrix4();
    const along = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const across = new THREE.Vector3();
    const size = new THREE.Vector3();
    leaves.forEach((leaf, i) => {
      const cx = Math.cos(leaf.azimuth);
      const cz = Math.sin(leaf.azimuth);
      const s = Math.sin(leaf.slope);
      const c = Math.cos(leaf.slope);
      along.set(-cx * s, c, -cz * s); // up the skirt
      normal.set(cx * c, s, cz * c); // out of it
      across.crossVectors(along, normal);
      basis.makeBasis(across, along, normal).setPosition(leaf.x, leaf.y, leaf.z);
      tip.makeRotationX(leaf.lean);
      roll.makeRotationZ(leaf.roll);
      matrix.copy(basis).multiply(tip).multiply(roll).scale(size.setScalar(leaf.size));
      matrix.toArray(placement.array, i * 16);
    });
  }

  let disposed = false;
  let heads: THREE.InstancedMesh | null = null;
  let star: THREE.Mesh | null = null;
  const geometry = new THREE.BufferGeometry();
  let shapes: Shape[] | null = null;
  let upper = -1; // the face the built-in attributes now hold
  /** Puts the faces of reel `page` and of the one below it into the mesh. */
  const hold = (page: number) => {
    if (!shapes) return;
    const a = page % shapes.length;
    if (a === upper) return;
    upper = a;
    const from = shapes[a];
    const to = shapes[(a + 1) % shapes.length];
    geometry.setAttribute("position", from.position);
    geometry.setAttribute("normal", from.normal);
    geometry.setAttribute("uv", from.uv);
    geometry.setAttribute("positionB", to.position);
    geometry.setAttribute("normalB", to.normal);
    geometry.setAttribute("uvB", to.uv);
    geometry.setAttribute("jaw", from.jaw);
    geometry.setAttribute("jawB", to.jaw);
    material.map = from.texture;
    mapB.value = to.texture;
  };
  Promise.all([
    fetch(HEADS_URL).then((response) => response.json() as Promise<Heads>),
    Promise.all(FACES.map((face) => new THREE.TextureLoader().loadAsync(face.image))),
  ])
    .then(([built, textures]) => {
      if (disposed) {
        textures.forEach((texture) => texture.dispose());
        return;
      }
      shapes = FACES.map((face, i) => {
        const { positions, uvs, jaws } = built.faces[face.id];
        const position = new THREE.Float32BufferAttribute(positions, 3);
        // each head's own normals, worked out on its own shape
        const solo = new THREE.BufferGeometry();
        solo.setAttribute("position", position);
        solo.setIndex(built.indices);
        solo.computeVertexNormals();
        const normal = solo.getAttribute("normal") as THREE.BufferAttribute;
        const texture = textures[i];
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        return { position, normal, uv: new THREE.Float32BufferAttribute(uvs, 2), jaw: new THREE.Float32BufferAttribute(jaws, 3), texture };
      });
      geometry.setIndex(built.indices);
      geometry.setAttribute("inner", new THREE.Float32BufferAttribute(built.inner, 1));
      hold(0);
      material.needsUpdate = true;
      heads = new THREE.InstancedMesh(geometry, material, leaves.length);
      heads.instanceMatrix = placement;
      // the tree is always in view, and a head on its way to another has no fixed bounds to cull by
      heads.frustumCulled = false;
      tree.add(heads);
      star = new THREE.Mesh(geometry, material);
      star.frustumCulled = false;
      star.scale.setScalar(TOPPER);
      topper.add(star);
    })
    .catch((error: unknown) => console.error(error));

  // the feed: created first, so that at each touch it has already said whether the page is being dragged
  const pager = createPager(host, track, { onTarget: () => {}, onRest: (page) => hooks.onLive(page) });

  let angle = 0;
  let zoom = 1;
  let fitDist = 4;
  let resume = 0;
  let spin = 0; // rad/ms carried from the last drag

  let w = 1;
  let h = 1;
  const fit = () => {
    w = mount.clientWidth || 1;
    h = mount.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    fitDist = Math.max((top * 0.56) / half, (TREE_RADIUS * 1.26) / (half * camera.aspect));
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(fit);
  observer.observe(mount);
  fit();

  // One finger sideways turns the tree, up or down it is the feed's (pager.ts); two zoom.
  const pointers = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  let lastMove = 0;
  const spread = () => {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  let turning = false;
  let downX = 0;
  let downY = 0;
  const onDown = (event: PointerEvent) => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    spin = 0;
    turning = false;
    downX = event.clientX;
    downY = event.clientY;
    if (pointers.size === 2) pinch = spread();
  };
  const onMove = (event: PointerEvent) => {
    const pointer = pointers.get(event.pointerId);
    if (!pointer) return;
    const dx = event.clientX - pointer.x;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (pointers.size === 1) {
      if (!turning) {
        const mx = event.clientX - downX;
        const my = event.clientY - downY;
        // the same test the pager makes: a drag is the tree's only if it is not the page's
        if (pager.dragging() || Math.hypot(mx, my) < SLOP || Math.abs(mx) <= Math.abs(my)) return;
        turning = true;
        try {
          host.setPointerCapture(event.pointerId);
        } catch {
          // a synthetic or already released pointer: the drag still works without capture
        }
      }
      const turned = (dx / w) * Math.PI * 1.4;
      angle += turned;
      const now = performance.now();
      const dt = Math.max(1, now - lastMove);
      spin = dt < 80 ? turned / dt : 0;
      lastMove = now;
    } else if (pointers.size === 2) {
      const now = spread();
      if (pinch > 0 && now > 0) zoom = THREE.MathUtils.clamp((zoom * pinch) / now, 0.12, 1);
      pinch = now;
    }
  };
  const onUp = (event: PointerEvent) => {
    if (!pointers.delete(event.pointerId)) return;
    if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
    if (!turning || performance.now() - lastMove > 80) spin = 0;
    turning = false;
    if (pointers.size === 0) resume = performance.now() + RESUME_MS;
  };
  // a pinch on a trackpad arrives as a wheel with ctrl; any other wheel turns the page
  const onWheel = (event: WheelEvent) => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    zoom = THREE.MathUtils.clamp(zoom * Math.exp(event.deltaY * 0.01), 0.12, 1);
  };
  host.addEventListener("pointerdown", onDown);
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerup", onUp);
  host.addEventListener("pointercancel", onUp);
  host.addEventListener("wheel", onWheel, { passive: false });

  let last = 0;
  let slow = 0;
  let judged = 0;
  renderer.setAnimationLoop((now: number) => {
    const dt = last ? Math.min(now - last, 100) : 16;
    last = now;
    // Where the feed stands: on a reel the heads are that reel's; between two they are on their way,
    // lingering a little at either end so that a face at rest is wholly itself.
    const at = Math.max(0, pager.tick(now));
    const page = Math.floor(at);
    const t = at - page;
    hold(page);
    morph.value = t * t * (3 - 2 * t);
    // the mouth follows the voice quickly, but not in one frame; its shape a little slower than its opening
    const mouth = hooks.mouth();
    sing.value += (mouth.open - sing.value) * (1 - Math.exp(-dt / 22));
    purse.value += (mouth.round * Math.min(1, mouth.open * 3) - purse.value) * (1 - Math.exp(-dt / 45));
    if (pointers.size === 0) {
      if (Math.abs(spin) > 0.00002) {
        angle += spin * dt;
        spin *= Math.pow(0.996, dt);
      } else if (now >= resume) {
        angle += (TURN_RATE * dt) / 1000;
      }
    }
    tree.rotation.y = angle;
    const dist = fitDist * zoom;
    // zooming in closes on the middle of the tree
    camera.position.set(0, middle + Math.sin(ELEVATION) * dist, Math.cos(ELEVATION) * dist);
    camera.lookAt(0, middle, 0);
    // the one at the top does not turn with the tree: it keeps facing whoever looks
    topper.lookAt(camera.position);
    renderer.render(scene, camera);

    if (dt > SLOW_MS) slow += 1;
    judged += 1;
    if (judged >= WINDOW) {
      if (slow / judged > SLOW_SHARE && ratio > minRatio) {
        ratio = Math.max(minRatio, ratio * DPR_STEP);
        renderer.setPixelRatio(ratio);
        renderer.setSize(w, h, false);
      }
      slow = 0;
      judged = 0;
    }
  });

  return {
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      observer.disconnect();
      pager.dispose();
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerup", onUp);
      host.removeEventListener("pointercancel", onUp);
      host.removeEventListener("wheel", onWheel);
      heads?.dispose();
      geometry.dispose();
      material.dispose();
      shapes?.forEach((shape) => shape.texture.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}
