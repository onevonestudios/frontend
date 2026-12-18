type Point = [number, number, number];
const turn = 2 * Math.PI;

function unit([x, y, z]: Point): Point {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

// Truncating the twelve corners of an icosahedron gives the five-sided
// leather panels. The short edges between them complete the hexagons.
const corners: Point[] = [[0, 0, 1], [0, 0, -1]];
for (let i = 0; i < 10; i++) {
  const angle = i * turn / 10 - Math.PI / 2;
  corners.push(unit([2 * Math.cos(angle), 2 * Math.sin(angle), i % 2 ? -1 : 1]));
}

const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Point, b: Point): Point => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const cut = (a: Point, b: Point) =>
  unit([2 * a[0] + b[0], 2 * a[1] + b[1], 2 * a[2] + b[2]]);

const seams: Point[][] = [];
const panels = corners.map((center, i) => {
  const neighbors = corners.filter((other, j) => {
    const adjacent = j !== i && dot(center, other) > 0;
    if (adjacent && j > i) seams.push([cut(center, other), cut(other, center)]);
    return adjacent;
  });
  const x = cross(center, neighbors[0]);
  const y = cross(center, x);
  const angle = (p: Point) => Math.atan2(dot(p, y), dot(p, x));
  return neighbors.sort((a, b) => angle(a) - angle(b)).map(p => cut(center, p));
});

// Subdivide before projection so the stitches follow the ball's curvature.
function curve(points: Point[]) {
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length];
    return [a, cut(a, b), cut(b, a)];
  });
}
const surfaces = [...panels.map(curve), ...seams.map(edge => curve(edge).slice(0, 4))];

export function projectBall(angle: number) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return surfaces.map((surface, i) => {
    let visible = false;
    const points = surface.map(([x, y, z]) => {
      const u = x * cos + z * sin;
      const depth = z * cos - x * sin;
      if (depth >= 0) visible = true;
      // Push the hidden part of a crossing panel outside the circular clip.
      const scale = 100 * (1 + Math.max(0, -depth));
      return `${(u * scale).toFixed(2)},${(y * scale).toFixed(2)}`;
    });
    return visible ? `M${points.join("L")}${i < panels.length ? "Z" : ""}` : "";
  });
}

export function sceneProgress(centers: number[], focus: number) {
  const next = centers.findIndex(center => center > focus);
  if (next < 0) return centers.length - 1;
  if (!next) return 0;
  const t = (focus - centers[next - 1]) / (centers[next] - centers[next - 1]);
  return next - 1 + t * t * (3 - 2 * t);
}
