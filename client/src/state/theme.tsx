/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Extra feature: light / dark theme.
 * Mode "system" follows the operating system setting live (prefers-color-scheme);
 * the user's choice is remembered in localStorage.
 *
 * The theme attribute on <html> is set BEFORE React re-renders (in the click / media-change
 * handlers). Components that paint with the theme's CSS colours (the floor canvas, the
 * header light) repaint in their effects, and React runs a child's effects before its
 * parent's, so if the provider set the attribute in its own effect they would read the
 * OLD colours and keep them until a reload. Switching cross-fades the page with the View
 * Transitions API where the browser has it (skipped under reduced motion).
 */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

export type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
  resolved: 'light' | 'dark';
  setMode: (m: ThemeMode) => void;
  cycle: () => void;
}

const ThemeContext = createContext<ThemeState | null>(null);
const KEY = 'courtside-theme';
const media = () => window.matchMedia('(prefers-color-scheme: dark)');

function readMode(): ThemeMode {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

const resolve = (mode: ThemeMode, systemDark: boolean): 'light' | 'dark' => (mode === 'system' ? (systemDark ? 'dark' : 'light') : mode);

/** Put the theme on <html> (the CSS custom properties switch with it). */
function applyTheme(t: 'light' | 'dark') {
  const root = document.documentElement;
  if (root.dataset.theme !== t) root.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#161816' : '#f5f3ee');
}

/** Run a DOM change as a cross-fade when the browser supports it. */
function withTransition(change: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (doc.startViewTransition && !reduced) {
    try {
      doc.startViewTransition(change);
      return;
    } catch {
      /* fall through */
    }
  }
  change();
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readMode);
  const [systemDark, setSystemDark] = useState(() => media().matches);

  useEffect(() => {
    const m = media();
    const onChange = () => {
      // the OS switched: only matters in Auto mode
      if (readMode() === 'system') {
        withTransition(() => {
          applyTheme(m.matches ? 'dark' : 'light');
          flushSync(() => setSystemDark(m.matches));
        });
      } else setSystemDark(m.matches);
    };
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, []);

  const resolved = resolve(mode, systemDark);

  // safety net (first render, and any path that did not apply it already)
  useLayoutEffect(() => applyTheme(resolved), [resolved]);

  const value = useMemo<ThemeState>(() => {
    const setMode = (m: ThemeMode) => {
      if (m === mode) return;
      try {
        if (m === 'system') localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, m);
      } catch {
        /* storage unavailable */
      }
      withTransition(() => {
        applyTheme(resolve(m, media().matches));
        flushSync(() => setModeState(m));
      });
    };
    const order: ThemeMode[] = ['system', 'light', 'dark'];
    return { mode, resolved, setMode, cycle: () => setMode(order[(order.indexOf(mode) + 1) % order.length]) };
  }, [mode, resolved]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeState {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme outside ThemeProvider');
  return ctx;
}
