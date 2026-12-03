import { CanvasTexture, SRGBColorSpace } from 'three';

/**
 * Muay's face is drawn as 2D anime features on a canvas, then wrapped onto a patch of the head.
 * Canvas pixels map linearly to angles on the head sphere (see `FACE_PATCH` in character.ts),
 * so features drawn here keep their proportions in 3D.
 */
export const FACE_CANVAS = { width: 768, height: 520 } as const;

export type EyeShape = 'open' | 'happy';
export type MouthShape = 'smile' | 'open' | 'small' | 'grin';

export interface FaceState {
  eyes: EyeShape;
  /** 0 closed – 1 open (blink) */
  openness: number;
  /** -1…1, where the irises look */
  lookX: number;
  lookY: number;
  mouth: MouthShape;
  /** 0–1 mouth opening for talking */
  mouthOpen: number;
  /** raises one brow when thinking */
  browRaise: number;
  blush: number;
}

const INK = '#1b1f2e';
const BROW = '#2e3148';
const MOUTH = '#7a3443';
const TONGUE = '#e58c9a';

const CX = FACE_CANVAS.width / 2;
const EYE_DX = 140;
const EYE_Y = 236;
const EYE_W = 146;
const EYE_H = 176;
/** Scale for strokes and details, relative to the eye size they were tuned at. */
const K = EYE_W / 104;
const MOUTH_Y = 384;

export class Face {
  readonly texture: CanvasTexture;
  private readonly ctx: CanvasRenderingContext2D;
  private lastKey = '';

  constructor() {
    const canvas = document.createElement('canvas');
    canvas.width = FACE_CANVAS.width;
    canvas.height = FACE_CANVAS.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;
    this.texture = new CanvasTexture(canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 4;
  }

  /** Redraws only when the quantised state changes. */
  update(state: FaceState): void {
    const q = (v: number, step: number) => Math.round(v / step) * step;
    const s: FaceState = {
      ...state,
      openness: q(state.openness, 0.1),
      lookX: q(state.lookX, 0.05),
      lookY: q(state.lookY, 0.05),
      mouthOpen: q(state.mouthOpen, 0.2),
      browRaise: q(state.browRaise, 0.1),
      blush: q(state.blush, 0.05),
    };
    const key = JSON.stringify(s);
    if (key === this.lastKey) return;
    this.lastKey = key;
    this.draw(s);
    this.texture.needsUpdate = true;
  }

  private draw(s: FaceState) {
    const { ctx } = this;
    ctx.clearRect(0, 0, FACE_CANVAS.width, FACE_CANVAS.height);
    this.drawBlush(s.blush);
    for (const side of [-1, 1] as const) {
      const cx = CX + side * EYE_DX;
      this.drawBrow(cx, side, side === 1 ? s.browRaise : 0);
      if (s.eyes === 'happy') this.drawHappyEye(cx);
      else if (s.openness < 0.15) this.drawClosedEye(cx);
      else this.drawOpenEye(cx, side, s);
    }
    this.drawMouth(s);
  }

  private drawBlush(amount: number) {
    const { ctx } = this;
    for (const side of [-1, 1]) {
      const x = CX + side * 196;
      const y = 340;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 74);
      g.addColorStop(0, `rgba(232, 140, 152, ${0.55 * amount})`);
      g.addColorStop(1, 'rgba(232, 140, 152, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, 74, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawBrow(cx: number, side: -1 | 1, raise: number) {
    const { ctx } = this;
    const y = EYE_Y - EYE_H * 0.74 - raise * 18;
    ctx.strokeStyle = BROW;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - side * 48, y + 8);
    ctx.quadraticCurveTo(cx + side * 6, y - 10 - raise * 6, cx + side * 54, y + 2);
    ctx.stroke();
  }

  private drawOpenEye(cx: number, side: -1 | 1, s: FaceState) {
    const { ctx } = this;
    const h = EYE_H * s.openness;
    const cy = EYE_Y + (EYE_H - h) * 0.35;
    const rx = EYE_W / 2;
    const ry = h / 2;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

    // Iris: deep lavender fading lighter toward the bottom
    const ix = cx + s.lookX * EYE_W * 0.13;
    const iy = EYE_Y + 10 * K + s.lookY * EYE_H * 0.08;
    const irx = EYE_W * 0.41;
    const iry = EYE_H * 0.44;
    const iris = ctx.createLinearGradient(0, iy - iry, 0, iy + iry);
    iris.addColorStop(0, '#2a2552');
    iris.addColorStop(0.55, '#5b4fa6');
    iris.addColorStop(1, '#a79de0');
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(ix, iy, irx, iry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(27, 22, 56, 0.85)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#1a1533';
    ctx.beginPath();
    ctx.ellipse(ix, iy + 4 * K, irx * 0.42, iry * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Catch-lights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ix - (side * 2 + 14) * K, iy - 22 * K, 13 * K, 17 * K, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(ix + 15 * K, iy + 26 * K, 6.5 * K, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();

    // Upper lash line with a small flick at the outer corner
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineWidth = 12 * K;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + 2, ry + 2, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    const outer = cx + side * (rx + 4);
    ctx.lineWidth = 7 * K;
    ctx.beginPath();
    ctx.moveTo(cx + side * rx * 0.86, cy - ry * 0.5);
    ctx.quadraticCurveTo(outer + side * 8 * K, cy - ry * 0.55, outer + side * 14 * K, cy - ry * 0.8);
    ctx.stroke();

    // Lower lash hint
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 4 * K;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 2, ry + 1, 0, Math.PI * 0.32, Math.PI * 0.68);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  private drawClosedEye(cx: number) {
    const { ctx } = this;
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineWidth = 10 * K;
    ctx.beginPath();
    ctx.moveTo(cx - EYE_W / 2, EYE_Y + 30 * K);
    ctx.quadraticCurveTo(cx, EYE_Y + 56 * K, cx + EYE_W / 2, EYE_Y + 30 * K);
    ctx.stroke();
  }

  private drawHappyEye(cx: number) {
    const { ctx } = this;
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 11 * K;
    ctx.beginPath();
    ctx.moveTo(cx - EYE_W / 2 + 6, EYE_Y + 40 * K);
    ctx.quadraticCurveTo(cx, EYE_Y - 30 * K, cx + EYE_W / 2 - 6, EYE_Y + 40 * K);
    ctx.stroke();
  }

  private drawMouth(s: FaceState) {
    const { ctx } = this;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const open = s.mouth === 'open' ? 0.35 + s.mouthOpen * 0.65 : s.mouth === 'grin' ? 1 : 0;

    if (open > 0) {
      const w = s.mouth === 'grin' ? 40 : 26 + open * 8;
      const depth = 12 + open * 32;
      ctx.fillStyle = MOUTH;
      ctx.beginPath();
      ctx.moveTo(CX - w, MOUTH_Y - 4);
      ctx.quadraticCurveTo(CX, MOUTH_Y + 2, CX + w, MOUTH_Y - 4);
      ctx.quadraticCurveTo(CX, MOUTH_Y + depth * 1.4, CX - w, MOUTH_Y - 4);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = TONGUE;
      ctx.beginPath();
      ctx.ellipse(CX, MOUTH_Y + depth, w * 0.7, depth * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.strokeStyle = MOUTH;
    ctx.lineWidth = 7;
    ctx.beginPath();
    if (s.mouth === 'small') {
      ctx.moveTo(CX - 16, MOUTH_Y + 4);
      ctx.quadraticCurveTo(CX, MOUTH_Y + 1, CX + 18, MOUTH_Y - 3);
    } else {
      ctx.moveTo(CX - 26, MOUTH_Y - 3);
      ctx.quadraticCurveTo(CX, MOUTH_Y + 18, CX + 26, MOUTH_Y - 3);
    }
    ctx.stroke();
  }

  dispose(): void {
    this.texture.dispose();
  }
}
