/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * The multi-sport hall floor, in metres: one basketball court, one volleyball court and
 * four badminton courts painted over each other (the usual LCSD arena layout).
 * paintFloor() draws it on a 2D canvas: the page background and the WebGL login scene's
 * floor texture both use it, so every rendition of the floor has the same lines.
 */

export interface FloorColors {
  floor: string;
  basketball: string;
  volleyball: string;
  badminton: string;
}

type Shape =
  | { k: 'rect'; x: number; y: number; w: number; h: number }
  | { k: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { k: 'arc'; x: number; y: number; r: number; a0?: number; a1?: number };

/** Basketball (FIBA 28 x 15), centred on the origin. */
const BASKETBALL: Shape[] = [
  { k: 'rect', x: -14, y: -7.5, w: 28, h: 15 },
  { k: 'line', x1: 0, y1: -7.5, x2: 0, y2: 7.5 },
  { k: 'arc', x: 0, y: 0, r: 1.8 },
  // keys and free-throw circles
  { k: 'rect', x: -14, y: -2.45, w: 5.8, h: 4.9 },
  { k: 'rect', x: 8.2, y: -2.45, w: 5.8, h: 4.9 },
  { k: 'arc', x: -8.2, y: 0, r: 1.8, a0: -Math.PI / 2, a1: Math.PI / 2 },
  { k: 'arc', x: 8.2, y: 0, r: 1.8, a0: Math.PI / 2, a1: (3 * Math.PI) / 2 },
  // three-point arcs (6.75 m from the basket at 1.575 m from the end line)
  { k: 'arc', x: -12.425, y: 0, r: 6.75, a0: -1.35, a1: 1.35 },
  { k: 'arc', x: 12.425, y: 0, r: 6.75, a0: Math.PI - 1.35, a1: Math.PI + 1.35 },
];

/** Volleyball (18 x 9), centred along the hall, with centre and attack lines. */
const VOLLEYBALL: Shape[] = [
  { k: 'rect', x: -9, y: -4.5, w: 18, h: 9 },
  { k: 'line', x1: 0, y1: -4.5, x2: 0, y2: 4.5 },
  { k: 'line', x1: -3, y1: -4.5, x2: -3, y2: 4.5 },
  { k: 'line', x1: 3, y1: -4.5, x2: 3, y2: 4.5 },
];

/** Four badminton courts (13.4 x 6.1) in a 2 x 2 block. */
function badminton(cx: number, cy: number): Shape[] {
  const w = 13.4;
  const h = 6.1;
  const x = cx - w / 2;
  const y = cy - h / 2;
  return [
    { k: 'rect', x, y, w, h },
    { k: 'line', x1: cx, y1: y, x2: cx, y2: y + h },
    { k: 'line', x1: cx - 1.98, y1: y, x2: cx - 1.98, y2: y + h },
    { k: 'line', x1: cx + 1.98, y1: y, x2: cx + 1.98, y2: y + h },
    { k: 'line', x1: x + 0.76, y1: y, x2: x + 0.76, y2: y + h },
    { k: 'line', x1: x + w - 0.76, y1: y, x2: x + w - 0.76, y2: y + h },
    { k: 'line', x1: x, y1: y + 0.46, x2: x + w, y2: y + 0.46 },
    { k: 'line', x1: x, y1: y + h - 0.46, x2: x + w, y2: y + h - 0.46 },
    { k: 'line', x1: x, y1: cy, x2: cx - 1.98, y2: cy },
    { k: 'line', x1: cx + 1.98, y1: cy, x2: x + w, y2: cy },
  ];
}
const BADMINTON: Shape[] = [...badminton(-7, -3.4), ...badminton(7, -3.4), ...badminton(-7, 3.4), ...badminton(7, 3.4)];

function stroke(ctx: CanvasRenderingContext2D, shapes: Shape[], s: number, ox: number, oy: number) {
  ctx.beginPath();
  for (const sh of shapes) {
    if (sh.k === 'rect') ctx.rect(ox + sh.x * s, oy + sh.y * s, sh.w * s, sh.h * s);
    else if (sh.k === 'line') {
      ctx.moveTo(ox + sh.x1 * s, oy + sh.y1 * s);
      ctx.lineTo(ox + sh.x2 * s, oy + sh.y2 * s);
    } else {
      const a0 = sh.a0 ?? 0;
      const a1 = sh.a1 ?? Math.PI * 2;
      ctx.moveTo(ox + (sh.x + sh.r * Math.cos(a0)) * s, oy + (sh.y + sh.r * Math.sin(a0)) * s);
      ctx.arc(ox + sh.x * s, oy + sh.y * s, sh.r * s, a0, a1);
    }
  }
  ctx.stroke();
}

/**
 * Paint the floor. `scale` is px per metre, (ox, oy) is where the hall centre lands.
 * `alpha` scales the line paint (0..1) so working screens can calm the floor down.
 */
export function paintFloor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: { scale: number; ox: number; oy: number; colors: FloorColors; alpha?: number; lineWidth?: number; grain?: boolean }
) {
  const { scale: s, ox, oy, colors, alpha = 1, lineWidth = 2, grain = false } = opts;
  ctx.fillStyle = colors.floor;
  ctx.fillRect(0, 0, w, h);
  if (grain) {
    // fine PU floor speckle, seeded so repaints match
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const n = Math.floor((w * h) / 90);
    for (let i = 0; i < n; i += 1) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
    }
  }
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'butt';
  ctx.globalAlpha = 0.55 * alpha;
  ctx.strokeStyle = colors.badminton;
  stroke(ctx, BADMINTON, s, ox, oy);
  ctx.globalAlpha = 0.7 * alpha;
  ctx.strokeStyle = colors.volleyball;
  stroke(ctx, VOLLEYBALL, s, ox, oy);
  ctx.globalAlpha = 0.8 * alpha;
  ctx.strokeStyle = colors.basketball;
  stroke(ctx, BASKETBALL, s, ox, oy);
  ctx.globalAlpha = 1;
}

/** Read the floor colours of the current theme from the CSS custom properties. */
export function themeFloorColors(): FloorColors {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    floor: v('--scene-floor', '#2f5d50'),
    basketball: v('--paint-basketball', '#d0452f'),
    volleyball: v('--paint-volleyball', '#e8b923'),
    badminton: v('--paint-badminton', '#f1f4f2'),
  };
}

/** A theme colour as a 0xRRGGBB number (for PixiJS / three.js). */
export function themeHex(name: string, fallback: string): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  const hex = raw.startsWith('#') ? raw.slice(1, 7) : fallback.slice(1, 7);
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
  return parseInt(full, 16);
}
