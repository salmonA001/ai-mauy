import { CanvasTexture, SRGBColorSpace } from 'three';

/**
 * The fringe and side locks are painted onto a shell that hugs the front of the head.
 * Alpha cuts out the strand shapes, an ink line traces their tips, and a soft band adds the anime sheen.
 */
export const FRINGE_PATCH = {
  phiStart: Math.PI / 2 - 1.45,
  phiLength: 2.9,
  thetaStart: 0,
  thetaLength: 2.5,
} as const;

const WIDTH = 768;
const HEIGHT = Math.round((WIDTH / FRINGE_PATCH.phiLength) * FRINGE_PATCH.thetaLength);

const HAIR = '#3a3f62';
const HAIR_DEEP = '#2a2e4a';
const SHEEN = '#5d6390';
const INK = '#1b1f2e';

type Point = [x: number, y: number];

/** Lower hair edge, viewer's left to right: side lock, fringe tips (T) and notches between them, side lock. */
const edge: Point[] = [
  [0, HEIGHT],
  [62, 646],
  [150, 330], // temple
  [196, 430],
  [236, 318],
  [284, 404],
  [316, 312],
  [352, 396],
  [394, 292], // parting
  [432, 388],
  [470, 316],
  [510, 408],
  [546, 322],
  [586, 432],
  [622, 334], // temple
  [708, 650],
  [WIDTH, HEIGHT],
];

/**
 * Curves through the points. Going down a strand holds its width then tapers to a point; going up sweeps out
 * of the tip. The control point is the same in either direction, so fill and ink line up exactly.
 */
function trace(path: CanvasPath, points: Point[]) {
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    if (by > ay) path.quadraticCurveTo(ax + (bx - ax) * 0.15, ay + (by - ay) * 0.75, bx, by);
    else path.quadraticCurveTo(ax + (bx - ax) * 0.85, ay + (by - ay) * 0.25, bx, by);
  }
}

export function createFringeTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');

  const shape = new Path2D();
  shape.moveTo(0, 0);
  shape.lineTo(WIDTH, 0);
  shape.lineTo(WIDTH, HEIGHT);
  trace(shape, [...edge].reverse());
  shape.closePath();

  const fill = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  fill.addColorStop(0, HAIR_DEEP);
  fill.addColorStop(0.35, HAIR);
  fill.addColorStop(1, HAIR_DEEP);
  ctx.fillStyle = fill;
  ctx.fill(shape);

  ctx.save();
  ctx.clip(shape);

  // Sheen: a broken band across the crown
  ctx.strokeStyle = SHEEN;
  ctx.lineCap = 'round';
  ctx.lineWidth = 16;
  ctx.globalAlpha = 0.7;
  for (const [from, to] of [
    [0.12, 0.3],
    [0.34, 0.47],
    [0.52, 0.66],
    [0.7, 0.86],
  ]) {
    ctx.beginPath();
    for (let t = from; t <= to + 0.001; t += 0.01) {
      const x = t * WIDTH;
      const y = 226 - Math.sin(t * Math.PI) * 22 + (t > 0.5 ? (t - 0.5) * 10 : 0);
      if (t === from) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Strand separations rising out of each notch
  ctx.strokeStyle = HAIR_DEEP;
  ctx.lineWidth = 4;
  for (let i = 2; i < edge.length - 2; i += 2) {
    const [x, y] = edge[i];
    ctx.beginPath();
    ctx.moveTo(x, y + 4);
    ctx.quadraticCurveTo(x + 6, y - 60, x + (x - WIDTH / 2) * 0.12, y - 120);
    ctx.stroke();
  }
  ctx.restore();

  // Ink along the tips
  ctx.beginPath();
  ctx.moveTo(...edge[0]);
  trace(ctx, edge);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.stroke();

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
