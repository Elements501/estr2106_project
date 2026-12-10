/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * React wrapper around Leaflet + OpenStreetMap tiles (free, no API key).
 * Leaflet itself is loaded by index.html as the global `L`.
 * Markers are custom ball pins showing each venue's number; popups contain normal
 * <a href="/locations/:id"> links, which the router turns into SPA navigation.
 * Also: hovering pins (onHover), and a "pick on map" mode where a click on the map
 * reports its position (onMapClick) to set the distance starting point.
 */
import { useEffect, useRef, useState } from 'react';
import type { RefPoint } from '../types';
import { escapeHtml } from '../utils/format';

declare global {
  interface Window {
    L?: any;
  }
}

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  count?: number;
  /** jersey number shown on the ball pin (stable per venue) */
  num?: number;
  href?: string;
}

interface Props {
  markers: MapMarker[];
  reference?: RefPoint | null;
  radiusKm?: number | null;
  activeId?: string | null;
  height?: number | string;
  zoom?: number;
  className?: string;
  label?: string;
  /** show a popup with "Open venue" when a pin is clicked (default true) */
  popups?: boolean;
  /** called once with the Leaflet map (the selection line listens to its move events) */
  onMap?: (map: any) => void;
  /** pin clicked */
  onPick?: (id: string) => void;
  /** pointer entered (id) or left (null) a pin */
  onHover?: (id: string | null) => void;
  /** when set, the map is in "pick a point" mode: a click reports its position */
  onMapClick?: ((lat: number, lng: number) => void) | null;
}

const HK_CENTER: [number, number] = [22.35, 114.15];

export function LeafletMap({
  markers,
  reference,
  radiusKm,
  activeId,
  height = 420,
  zoom = 11,
  className = '',
  label = 'Map',
  popups = true,
  onMap,
  onPick,
  onHover,
  onMapClick,
}: Props) {
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  const hoverRef = useRef(onHover);
  hoverRef.current = onHover;
  const clickRef = useRef(onMapClick);
  clickRef.current = onMapClick;
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const layer = useRef<any>(null);
  const markerRefs = useRef<Map<string, any>>(new Map());
  const [failed, setFailed] = useState(false);
  // re-fit the markers when the container resizes, until the user moves the map themselves
  const fitRef = useRef<(() => void) | null>(null);
  const userMoved = useRef(false);
  // the set of pins last framed: the map only re-frames when that set changes
  const framedKey = useRef<string | null>(null);

  // create the map once
  useEffect(() => {
    const L = window.L;
    if (!L || !el.current) {
      setFailed(true);
      return;
    }
    const m = L.map(el.current, { zoomControl: true, scrollWheelZoom: true, attributionControl: true }).setView(HK_CENTER, zoom);
    // OSM's tile policy: one host (the a/b/c subdomains are deprecated) and a Referer on every request.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      referrerPolicy: 'strict-origin-when-cross-origin',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
    }).addTo(m);
    map.current = m;
    onMap?.(m);
    layer.current = L.layerGroup().addTo(m);
    // the container may change size when the layout reflows (sidebar, mobile)
    const ro = new ResizeObserver(() => {
      m.invalidateSize();
      if (!userMoved.current) fitRef.current?.();
    });
    ro.observe(el.current);
    const moved = () => (userMoved.current = true);
    m.on('dragstart', moved);
    m.on('click', (e: any) => clickRef.current?.(e.latlng.lat, e.latlng.lng));
    el.current.addEventListener('wheel', moved, { passive: true });
    m.getContainer().querySelector('.leaflet-control-zoom')?.addEventListener('click', moved);
    return () => {
      ro.disconnect();
      // Leaflet finishes a zoom animation on a 250 ms timer that remove() does not cancel;
      // leaving the page mid-zoom would then throw "_leaflet_pos of undefined". Make it a no-op.
      m._onZoomTransitionEnd = () => {};
      m.stop();
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // "pick on map" mode: crosshair cursor, and pins do not swallow the click
  const picking = !!onMapClick;
  useEffect(() => {
    map.current?.getContainer().classList.toggle('picking', picking);
  }, [picking]);

  // (re)draw markers, reference point and radius
  useEffect(() => {
    const L = window.L;
    const m = map.current;
    if (!L || !m) return;
    layer.current.clearLayers();
    markerRefs.current.clear();

    const bounds: [number, number][] = [];
    if (reference) {
      if (radiusKm) {
        // colours come from CSS (.radius-circle), so they follow the theme
        L.circle([reference.lat, reference.lng], {
          radius: radiusKm * 1000,
          className: 'radius-circle',
          weight: 2,
          dashArray: '8 6',
          fillOpacity: 0.06,
          interactive: false,
        }).addTo(layer.current);
      }
      L.marker([reference.lat, reference.lng], {
        icon: L.divIcon({
          className: 'ref-icon',
          html: `<span class="ref-dot"></span><span class="ref-label">${escapeHtml(reference.label)}</span>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        }),
        keyboard: false,
        interactive: false,
        zIndexOffset: -100,
      }).addTo(layer.current);
    }

    for (const mk of markers) {
      const html = `<span class="pin">${mk.num !== undefined ? String(mk.num).padStart(2, '0') : ''}</span>`;
      const marker = L.marker([mk.lat, mk.lng], {
        title: mk.title,
        alt: mk.title,
        riseOnHover: true,
        icon: L.divIcon({ className: 'pin-icon', html, iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -18] }),
      });
      if (popups) {
        const popup = `<div class="map-popup">
          <strong>${escapeHtml(mk.title)}</strong>
          ${mk.subtitle ? `<span>${escapeHtml(mk.subtitle)}</span>` : ''}
          ${mk.href ? `<a href="${escapeHtml(mk.href)}">Open venue</a>` : ''}
        </div>`;
        marker.bindPopup(popup);
      }
      marker.addTo(layer.current);
      marker.on('click', (e: any) => {
        // while picking a point, a click on a pin picks the pin's position instead
        if (clickRef.current) {
          marker.closePopup?.();
          clickRef.current(e.latlng.lat, e.latlng.lng);
          return;
        }
        pickRef.current?.(mk.id);
      });
      marker.on('mouseover', () => hoverRef.current?.(mk.id));
      marker.on('mouseout', () => hoverRef.current?.(null));
      marker.getElement?.()?.setAttribute('data-venue', mk.id);
      markerRefs.current.set(mk.id, marker);
      bounds.push([mk.lat, mk.lng]);
    }

    fitRef.current = () => {
      // automatic framing is not animated: nothing to watch, and no animation left running if the user leaves at once
      if (bounds.length === 1) m.setView(bounds[0], Math.max(zoom, 15), { animate: false });
      else if (bounds.length > 1) {
        // frame the pins inside the part of the map that is on screen (a sticky pane can start below the fold's top)
        const rect = el.current?.getBoundingClientRect();
        const hidden = rect && rect.top < window.innerHeight * 0.6 ? Math.max(0, Math.min(rect.height - 240, rect.bottom - window.innerHeight)) : 0;
        m.fitBounds(bounds, { paddingTopLeft: [40, 40], paddingBottomRight: [40, 40 + hidden], maxZoom: 15, animate: false });
      }
    };
    // re-frame only when a different set of pins is shown (not when e.g. only distances change)
    const key = markers.map((mk) => mk.id).join(',');
    if (key !== framedKey.current) {
      framedKey.current = key;
      userMoved.current = false;
      fitRef.current();
    }
  }, [markers, reference, radiusKm, zoom, popups]);

  // highlight the marker of the hovered / selected venue
  useEffect(() => {
    markerRefs.current.forEach((mk, id) => {
      const node = mk.getElement?.();
      if (node) node.classList.toggle('pin-active', id === activeId);
      mk.setZIndexOffset(id === activeId ? 1000 : 0);
    });
  }, [activeId, markers]);

  return (
    <div className={`map-frame ${className}`} style={{ height }}>
      {failed ? (
        <div className="map-fallback">
          <strong>Map unavailable</strong>
          <span>The map library could not be loaded. Check the internet connection and reload.</span>
        </div>
      ) : (
        <div ref={el} className="map-canvas" role="region" aria-label={label} />
      )}
    </div>
  );
}
