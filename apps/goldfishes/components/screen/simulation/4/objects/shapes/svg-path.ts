// The SVG path parser: a path's d flattened into polygons or subpaths (curves and arcs as short segments).

export type Point = [number, number];

/** The path flattened into closed polygons (curves and arcs as short segments). */
export function polygonsOf(path: string): Point[][] {
  return subpathsOf(path)
    .filter((subpath) => subpath.points.length > 2)
    .map((subpath) => subpath.points);
}

/** The path flattened into its subpaths (curves and arcs as short segments), each open or closed (Z): what a stroke follows. */
export function subpathsOf(path: string): { points: Point[]; closed: boolean }[] {
  const polygons: { points: Point[]; closed: boolean }[] = [];
  let current: Point[] = [];
  let at = 0;
  const skip = () => {
    while (at < path.length && /[\s,]/.test(path[at]!)) at += 1;
  };
  const number = () => {
    skip();
    const match = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/.exec(path.slice(at, at + 40));
    if (!match) throw new Error(`mark path: number expected at ${at}`);
    at += match[0].length;
    return Number(match[0]);
  };
  // An arc's flags may be written without separators ("0 011.5 2").
  const flag = () => {
    skip();
    const value = path[at] === "1" ? 1 : 0;
    at += 1;
    return value;
  };
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  // The last control point, for S and T.
  let controlX = 0;
  let controlY = 0;
  let last = "";
  const close = (closed = false) => {
    if (current.length > 1) polygons.push({ points: current, closed });
    current = [];
  };
  const lineTo = (nx: number, ny: number) => {
    current.push([nx, ny]);
    x = nx;
    y = ny;
  };
  const cubic = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
    const steps = 12;
    const [x0, y0] = [x, y];
    for (let step = 1; step <= steps; step += 1) {
      const t = step / steps;
      const s = 1 - t;
      lineTo(s * s * s * x0 + 3 * s * s * t * x1 + 3 * s * t * t * x2 + t * t * t * x3, s * s * s * y0 + 3 * s * s * t * y1 + 3 * s * t * t * y2 + t * t * t * y3);
    }
    controlX = x2;
    controlY = y2;
  };
  const quadratic = (x1: number, y1: number, x2: number, y2: number) => {
    cubic(x + (2 / 3) * (x1 - x), y + (2 / 3) * (y1 - y), x2 + (2 / 3) * (x1 - x2), y2 + (2 / 3) * (y1 - y2), x2, y2);
    controlX = x1;
    controlY = y1;
  };
  // SVG's endpoint arc, through its centre (SVG 1.1 F.6.5).
  const arc = (rx: number, ry: number, rotation: number, large: number, sweep: number, x2: number, y2: number) => {
    if (rx === 0 || ry === 0) return lineTo(x2, y2);
    rx = Math.abs(rx);
    ry = Math.abs(ry);
    const phi = (rotation * Math.PI) / 180;
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    const dx = (x - x2) / 2;
    const dy = (y - y2) / 2;
    const px = cos * dx + sin * dy;
    const py = -sin * dx + cos * dy;
    const scale = (px * px) / (rx * rx) + (py * py) / (ry * ry);
    if (scale > 1) {
      rx *= Math.sqrt(scale);
      ry *= Math.sqrt(scale);
    }
    const sign = large === sweep ? -1 : 1;
    const numerator = Math.max(0, rx * rx * ry * ry - rx * rx * py * py - ry * ry * px * px);
    const factor = sign * Math.sqrt(numerator / (rx * rx * py * py + ry * ry * px * px || 1));
    const cx = (factor * rx * py) / ry;
    const cy = (-factor * ry * px) / rx;
    const angle = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const start = angle(1, 0, (px - cx) / rx, (py - cy) / ry);
    let delta = angle((px - cx) / rx, (py - cy) / ry, (-px - cx) / rx, (-py - cy) / ry);
    if (!sweep && delta > 0) delta -= Math.PI * 2;
    if (sweep && delta < 0) delta += Math.PI * 2;
    const centreX = cos * cx - sin * cy + (x + x2) / 2;
    const centreY = sin * cx + cos * cy + (y + y2) / 2;
    const steps = Math.max(4, Math.ceil(Math.abs(delta) / (Math.PI / 16)));
    for (let step = 1; step <= steps; step += 1) {
      const theta = start + (delta * step) / steps;
      const ex = rx * Math.cos(theta);
      const ey = ry * Math.sin(theta);
      lineTo(step === steps ? x2 : centreX + cos * ex - sin * ey, step === steps ? y2 : centreY + sin * ex + cos * ey);
    }
  };

  while (true) {
    skip();
    if (at >= path.length) break;
    let command = path[at]!;
    if (/[a-zA-Z]/.test(command)) at += 1;
    else if (last) command = last === "M" ? "L" : last === "m" ? "l" : last;
    else throw new Error(`mark path: command expected at ${at}`);
    const relative = command === command.toLowerCase();
    const ox = relative ? x : 0;
    const oy = relative ? y : 0;
    const upper = command.toUpperCase();
    if (upper !== "S" && upper !== "T" && upper !== "C" && upper !== "Q") {
      controlX = x;
      controlY = y;
    }
    switch (upper) {
      case "M": {
        close();
        const nx = ox + number();
        const ny = oy + number();
        x = startX = nx;
        y = startY = ny;
        current.push([nx, ny]);
        break;
      }
      case "L":
        lineTo(ox + number(), oy + number());
        break;
      case "H":
        lineTo(ox + number(), y);
        break;
      case "V":
        lineTo(x, oy + number());
        break;
      case "C": {
        const [x1, y1, x2, y2, x3, y3] = [ox + number(), oy + number(), ox + number(), oy + number(), ox + number(), oy + number()];
        cubic(x1, y1, x2, y2, x3, y3);
        break;
      }
      case "S": {
        const reflected = /[CcSs]/.test(last);
        const [x1, y1] = reflected ? [2 * x - controlX, 2 * y - controlY] : [x, y];
        const [x2, y2, x3, y3] = [ox + number(), oy + number(), ox + number(), oy + number()];
        cubic(x1, y1, x2, y2, x3, y3);
        break;
      }
      case "Q": {
        const [x1, y1, x2, y2] = [ox + number(), oy + number(), ox + number(), oy + number()];
        quadratic(x1, y1, x2, y2);
        break;
      }
      case "T": {
        const reflected = /[QqTt]/.test(last);
        const [x1, y1] = reflected ? [2 * x - controlX, 2 * y - controlY] : [x, y];
        quadratic(x1, y1, ox + number(), oy + number());
        break;
      }
      case "A": {
        const rx = number();
        const ry = number();
        const rotation = number();
        const large = flag();
        const sweep = flag();
        arc(rx, ry, rotation, large, sweep, ox + number(), oy + number());
        break;
      }
      case "Z":
        x = startX;
        y = startY;
        close(true);
        current = [[x, y]];
        break;
      default:
        throw new Error(`mark path: unknown command ${command}`);
    }
    // Arguments may repeat without the letter (an implicit repeat), taken as `last` above.
    last = command;
  }
  close();
  return polygons;
}
