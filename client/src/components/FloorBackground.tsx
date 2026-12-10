/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * The page ground: the multi-sport hall floor painted once on a fixed 2D canvas (no
 * animation, so working screens stay cheap). Repaints on resize and theme change.
 * `calm` lowers the line paint for admin screens.
 */
import { useLayoutEffect, useRef } from 'react';
import { paintFloor, themeFloorColors } from '../fx/court';
import { useTheme } from '../state/theme';

export function FloorBackground({ calm = false, scene = false }: { calm?: boolean; scene?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { resolved } = useTheme();

  // a layout effect, so a theme switch repaints in the same frame as the new colours
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas || !scene) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const paint = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // the basketball court's sidelines sit on the content edges (max-width minus gutters), so the
      // painted boundary is the layout boundary; vertically it is centred under the top bar
      const cs = getComputedStyle(document.documentElement);
      const maxw = parseFloat(cs.getPropertyValue('--maxw')) || 1560;
      const gutter = parseFloat(cs.getPropertyValue('--gutter')) || 40;
      const top = parseFloat(cs.getPropertyValue('--topbar-h')) || 72;
      const contentW = Math.min(w, maxw) - 2 * gutter;
      const scale = Math.max(34, contentW / 28);
      paintFloor(ctx, w, h, {
        scale,
        ox: w / 2,
        oy: top + Math.max((h - top) / 2, (15 * scale) / 2 + 24),
        colors: themeFloorColors(),
        alpha: (resolved === 'dark' ? 0.42 : 0.36) * (calm ? 0.4 : 1),
        lineWidth: 2,
        grain: true,
      });
    };
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [resolved, calm, scene]);

  // working pages have a plain background (DESIGN.md); the painted court is for the scenes
  if (!scene) return null;
  return <canvas ref={ref} className="floor-bg" aria-hidden="true" />;
}
