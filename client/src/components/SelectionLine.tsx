/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * The selection line: a teal court line traced around the selected venue row that runs
 * across the centre line to the venue's pin on the map (right angles only, like court
 * markings). Recomputed on scroll, resize and map moves; traced once on a new selection.
 * When the map sits below the table (narrow screens) only the row outline is drawn.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

interface Props {
  containerRef: RefObject<HTMLElement | null>;
  selectedId: string | null;
  map: any;
}

export function SelectionLine({ containerRef, selectedId, map }: Props) {
  const pathRef = useRef<SVGPathElement>(null);
  const [geo, setGeo] = useState<{ d: string; ring: { x: number; y: number } | null; w: number; h: number } | null>(null);
  const traced = useRef<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !selectedId) {
      setGeo(null);
      traced.current = null;
      return;
    }
    let raf = 0;
    const compute = () => {
      const c = container.getBoundingClientRect();
      const row = container.querySelector<HTMLElement>(`tr[data-venue="${CSS.escape(selectedId)}"]`);
      if (!row) {
        setGeo(null);
        return;
      }
      const r = row.getBoundingClientRect();
      const x1 = r.left - c.left + 1;
      const x2 = r.right - c.left - 1;
      const y1 = r.top - c.top + 1;
      const y2 = r.bottom - c.top - 1;
      const ym = (y1 + y2) / 2;
      // around the row, starting and ending on its right edge
      let d = `M${x2} ${ym}V${y1}H${x1}V${y2}H${x2}V${ym}`;
      let ring: { x: number; y: number } | null = null;

      const side = container.querySelector<HTMLElement>('.split-side');
      const pin = container.querySelector<HTMLElement>(`.pin-icon[data-venue="${CSS.escape(selectedId)}"]`);
      if (side && pin) {
        const s = side.getBoundingClientRect();
        const p = pin.getBoundingClientRect();
        const beside = s.left >= r.right - 2;
        const px = p.left + p.width / 2 - c.left;
        const py = p.top + p.height / 2 - c.top;
        const inView = p.left + p.width / 2 >= s.left && p.right - p.width / 2 <= s.right && py + c.top >= s.top && py + c.top <= s.bottom;
        if (beside) {
          const dx = s.left - c.left - 12; // just before the centre line
          if (inView) {
            const R = 21; // ring radius around the 30px ball
            d += `H${dx}V${py}H${px - R}`;
            ring = { x: px, y: py };
          } else {
            d += `H${dx}`;
          }
        }
      }
      setGeo({ d, ring, w: c.width, h: c.height });
    };
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(container);
    map?.on?.('move zoom moveend zoomend', schedule);
    // pins are re-created when the filters change; follow them
    const mo = new MutationObserver(schedule);
    mo.observe(container, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
      ro.disconnect();
      mo.disconnect();
      map?.off?.('move zoom moveend zoomend', schedule);
    };
  }, [containerRef, selectedId, map]);

  // trace the line once per new selection; later recomputes redraw instantly
  useLayoutEffect(() => {
    const path = pathRef.current;
    if (!path || !geo || !selectedId) return;
    if (traced.current === selectedId) {
      path.style.transition = 'none';
      path.style.strokeDasharray = 'none';
      return;
    }
    traced.current = selectedId;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const len = path.getTotalLength();
    path.style.transition = 'none';
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    path.getBoundingClientRect(); // commit the start state
    path.style.transition = 'stroke-dashoffset 420ms cubic-bezier(.2,.7,.1,1)';
    path.style.strokeDashoffset = '0';
  }, [geo, selectedId]);

  if (!geo) return null;
  return (
    <svg className="selection-line" width={geo.w} height={geo.h} aria-hidden="true">
      <path ref={pathRef} d={geo.d} />
      {geo.ring && <circle className="selection-ring" cx={geo.ring.x} cy={geo.ring.y} r={21} />}
    </svg>
  );
}
