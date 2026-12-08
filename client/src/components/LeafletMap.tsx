/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * React wrapper around Leaflet + OpenStreetMap tiles (free, no API key).
 * Leaflet itself is loaded by index.html as the global `L`.
 * Markers are custom pins showing each venue's number of events; popups contain normal
 * <a href="/locations/:id"> links, which the router turns into SPA navigation.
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
  /** called once with the Leaflet map (the selection line listens to its move events) */
  onMap?: (map: any) => void;
  /** pin clicked */
  onPick?: (id: string) => void;
}

const HK_CENTER: [number, number] = [22.35, 114.15];

export function LeafletMap({ markers, reference, radiusKm, activeId, height = 420, zoom = 11, className = '', label = 'Map', onMap, onPick }: Props) {
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const layer = useRef<any>(null);
  const markerRefs = useRef<Map<string, any>>(new Map());
  const [failed, setFailed] = useState(false);
  // re-fit the markers when the container resizes, until the user moves the map themselves
  const fitRef = useRef<(() => void) | null>(null);
  const userMoved = useRef(false);

  // create the map once
  useEffect(() => {
    const L = window.L;
    if (!L || !el.current) {
      setFailed(true);
      return;
    }
    const m = L.map(el.current, { zoomControl: true, scrollWheelZoom: true, attributionControl: true }).setView(HK_CENTER, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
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
    el.current.addEventListener('wheel', moved, { passive: true });
    m.getContainer().querySelector('.leaflet-control-zoom')?.addEventListener('click', moved);
    return () => {
      ro.disconnect();
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        L.circle([reference.lat, reference.lng], {
          radius: radiusKm * 1000,
          className: 'radius-circle',
          color: getComputedStyle(document.documentElement).getPropertyValue('--teal').trim() || '#2cc4b2',
          weight: 2,
          dashArray: '8 6',
          fillOpacity: 0.05,
        }).addTo(layer.current);
      }
      L.marker([reference.lat, reference.lng], {
        icon: L.divIcon({ className: 'ref-icon', html: '<span class="ref-dot"></span>', iconSize: [18, 18], iconAnchor: [9, 9] }),
        keyboard: false,
        zIndexOffset: -100,
      })
        .bindTooltip(`Distances from: ${escapeHtml(reference.label)}`, { direction: 'top', offset: [0, -8] })
        .addTo(layer.current);
    }

    for (const mk of markers) {
      const html = `<span class="pin">${mk.num !== undefined ? String(mk.num).padStart(2, '0') : ''}</span>`;
      const marker = L.marker([mk.lat, mk.lng], {
        title: mk.title,
        alt: mk.title,
        riseOnHover: true,
        icon: L.divIcon({ className: 'pin-icon', html, iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -18] }),
      });
      const popup = `<div class="map-popup">
          <strong>${escapeHtml(mk.title)}</strong>
          ${mk.subtitle ? `<span>${escapeHtml(mk.subtitle)}</span>` : ''}
          ${mk.href ? `<a href="${escapeHtml(mk.href)}">Open venue</a>` : ''}
        </div>`;
      marker.bindPopup(popup).addTo(layer.current);
      marker.on('click', () => pickRef.current?.(mk.id));
      marker.getElement?.()?.setAttribute('data-venue', mk.id);
      markerRefs.current.set(mk.id, marker);
      bounds.push([mk.lat, mk.lng]);
    }

    fitRef.current = () => {
      if (bounds.length === 1) m.setView(bounds[0], Math.max(zoom, 15));
      else if (bounds.length > 1) {
        // frame the pins inside the part of the map that is on screen (a sticky pane can start below the fold's top)
        const rect = el.current?.getBoundingClientRect();
        const hidden = rect && rect.top < window.innerHeight * 0.6 ? Math.max(0, Math.min(rect.height - 240, rect.bottom - window.innerHeight)) : 0;
        m.fitBounds(bounds, { paddingTopLeft: [40, 40], paddingBottomRight: [40, 40 + hidden], maxZoom: 15 });
      }
    };
    userMoved.current = false;
    fitRef.current();
  }, [markers, reference, radiusKm, zoom]);

  // highlight the marker of the hovered table row
  useEffect(() => {
    markerRefs.current.forEach((mk, id) => {
      const node = mk.getElement?.();
      if (node) node.classList.toggle('pin-active', id === activeId);
      if (id === activeId) mk.setZIndexOffset(1000);
      else mk.setZIndexOffset(0);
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
