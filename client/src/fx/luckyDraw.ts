/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * "I'm feeling lucky" draw (PixiJS + pixi-filters). A court split into one zone per
 * venue; a ball is served from the baseline, bounces across zones (each bounce sends a
 * teal ring and a shockwave through the floor) and lands in the zone of the event that
 * the server already picked. About 1.7 s; the caller can skip at any time.
 */
import { Application, Container, Graphics, Text } from 'pixi.js';
import { ShockwaveFilter } from 'pixi-filters';

export interface Zone {
  id: string;
  num: number;
  name: string;
}

export interface DrawColors {
  floor: number;
  line: number;
  teal: number;
  text: number;
  jersey: number;
  basketball: number;
  volleyball: number;
}

export interface LuckyDrawHandle {
  destroy: () => void;
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

export async function startLuckyDraw(
  host: HTMLElement,
  opts: { zones: Zone[]; targetId: string; colors: DrawColors; onDone: () => void }
): Promise<LuckyDrawHandle> {
  const { zones, targetId, colors, onDone } = opts;
  const app = new Application();
  await app.init({
    resizeTo: host,
    backgroundAlpha: 0,
    antialias: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true,
  });
  host.appendChild(app.canvas);
  try {
    await document.fonts.load('700 16px "Barlow Condensed"');
  } catch {
    /* system fallback font is fine */
  }

  const W = host.clientWidth;
  const H = host.clientHeight;
  const cols = Math.ceil(zones.length / 2);
  const courtW = Math.min(W - 120, 980);
  const courtH = Math.min(H - 140, courtW * 0.5);
  const cx = (W - courtW) / 2;
  const cy = (H - courtH) / 2 + 10;
  const zw = courtW / cols;
  const zh = courtH / 2;

  const floor = new Container();
  app.stage.addChild(floor);

  // the court: outline, centre line, zones (one per venue)
  const lines = new Graphics();
  // solid court so nothing behind the overlay shows through
  lines.rect(cx - 30, cy - 30, courtW + 60, courtH + 60).fill({ color: colors.floor });
  lines.rect(cx, cy, courtW, courtH).stroke({ width: 3, color: colors.line });
  lines.moveTo(cx, cy + zh).lineTo(cx + courtW, cy + zh).stroke({ width: 2, color: colors.line });
  for (let i = 1; i < cols; i += 1) lines.moveTo(cx + i * zw, cy).lineTo(cx + i * zw, cy + courtH).stroke({ width: 1.5, color: colors.line, alpha: 0.55 });
  // a little court paint for the hall feel
  lines.circle(cx + courtW / 2, cy + zh, Math.min(zh * 0.45, 70)).stroke({ width: 2, color: colors.basketball, alpha: 0.6 });
  lines.rect(cx + courtW * 0.18, cy + 10, courtW * 0.64, courtH - 20).stroke({ width: 2, color: colors.volleyball, alpha: 0.45 });
  floor.addChild(lines);

  const fills: Graphics[] = [];
  const centres = new Map<string, { x: number; y: number }>();
  zones.forEach((z, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = cx + col * zw;
    const y = cy + row * zh;
    const fill = new Graphics();
    fill.rect(x + 2, y + 2, zw - 4, zh - 4).fill({ color: colors.teal });
    fill.alpha = 0;
    floor.addChildAt(fill, 0);
    fills.push(fill);
    const num = new Text({ text: String(z.num).padStart(2, '0'), style: { fontFamily: 'Barlow Condensed', fontWeight: '800', fontSize: Math.min(34, zh * 0.3), fill: colors.jersey } });
    num.position.set(x + 12, y + 8);
    num.alpha = 0.9;
    const short = z.name.replace(/ Sports Centre$/i, '');
    const name = new Text({
      text: short.toUpperCase(),
      style: { fontFamily: 'Barlow Condensed', fontWeight: '700', fontSize: 13, letterSpacing: 1, fill: colors.text, wordWrap: true, wordWrapWidth: zw - 24 },
    });
    name.position.set(x + 12, y + zh - name.height - 10);
    name.alpha = 0.75;
    floor.addChild(num, name);
    centres.set(z.id, { x: x + zw / 2, y: y + zh / 2 + 6 });
  });

  // ball + contact shadow
  const shadow = new Graphics().ellipse(0, 0, 15, 6).fill({ color: 0x000000, alpha: 0.35 });
  const ball = new Graphics();
  ball.circle(0, 0, 14).fill({ color: colors.teal });
  ball.moveTo(-14, 0).lineTo(14, 0).stroke({ width: 1.6, color: colors.floor, alpha: 0.8 });
  ball.moveTo(0, -14).lineTo(0, 14).stroke({ width: 1.6, color: colors.floor, alpha: 0.8 });
  ball.arc(-20, 0, 14, -0.8, 0.8).stroke({ width: 1.6, color: colors.floor, alpha: 0.8 });
  ball.arc(20, 0, 14, Math.PI - 0.8, Math.PI + 0.8).stroke({ width: 1.6, color: colors.floor, alpha: 0.8 });
  app.stage.addChild(shadow, ball);

  // path: serve from outside the left baseline, three bounces, land on the target zone
  const others = zones.filter((z) => z.id !== targetId);
  const pick = () => centres.get(others[Math.floor(Math.random() * others.length)]?.id || targetId)!;
  const target = centres.get(targetId) || { x: cx + courtW / 2, y: cy + zh };
  const pts = [{ x: cx - 50, y: cy + courtH * 0.85 }, pick(), pick(), pick(), target];
  const durs = [480, 400, 340, 320];
  const heights = [150, 110, 75, 45];

  const shocks: ShockwaveFilter[] = [];
  const rings: { g: Graphics; t: number }[] = [];
  const bounce = (p: { x: number; y: number }) => {
    const f = new ShockwaveFilter({ center: { x: p.x, y: p.y }, amplitude: 7, wavelength: 80, speed: 480, brightness: 1.06, radius: 190, time: 0 });
    shocks.push(f);
    floor.filters = [...shocks];
    const g = new Graphics();
    g.position.set(p.x, p.y);
    app.stage.addChildAt(g, app.stage.getChildIndex(shadow));
    rings.push({ g, t: 0 });
  };

  let seg = 0;
  let t = 0;
  let landed = -1;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    onDone();
  };

  const tick = () => {
    const dt = app.ticker.deltaMS;
    // rings and shockwaves age every frame
    for (const r of rings) {
      r.t += dt;
      const k = Math.min(1, r.t / 600);
      r.g.clear().circle(0, 0, 10 + 70 * easeOut(k)).stroke({ width: 3, color: colors.teal, alpha: 1 - k });
    }
    for (const f of shocks) f.time += dt / 1000;
    if (shocks.length && shocks.every((f) => f.time > 0.8)) {
      shocks.length = 0;
      floor.filters = [];
    }

    if (seg < durs.length) {
      t += dt;
      const k = Math.min(1, t / durs[seg]);
      const a = pts[seg];
      const b = pts[seg + 1];
      const x = a.x + (b.x - a.x) * k;
      const y = a.y + (b.y - a.y) * k;
      const lift = 4 * heights[seg] * k * (1 - k); // parabola
      shadow.position.set(x, y + 4);
      shadow.scale.set(1 - lift / 400);
      ball.position.set(x, y - lift);
      ball.rotation += dt * 0.012;
      // squash on contact
      const near = Math.min(k, 1 - k);
      ball.scale.set(near < 0.06 ? 1.12 : 1, near < 0.06 ? 0.88 : 1);
      if (k >= 1) {
        bounce(b);
        seg += 1;
        t = 0;
        if (seg === durs.length) landed = 0;
      }
    } else if (landed >= 0) {
      landed += dt;
      const i = zones.findIndex((z) => z.id === targetId);
      if (fills[i]) fills[i].alpha = 0.28 * Math.min(1, landed / 220);
      ball.scale.set(1);
      if (landed > 650) finish();
    }
  };
  app.ticker.add(tick);

  return {
    destroy: () => {
      app.ticker.remove(tick);
      app.destroy(true, { children: true });
    },
  };
}
