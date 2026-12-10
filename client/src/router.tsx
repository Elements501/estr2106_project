/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * A tiny client-side router built on the History API.
 *  - every view has its own URL and is pushed to browser history (back/forward work)
 *  - internal links never reload the page: one document-level click handler intercepts
 *    every <a href="/..."> (including links inside Leaflet map popups)
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode, type AnchorHTMLAttributes } from 'react';

interface RouterState {
  path: string;
  search: string;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterState | null>(null);

const current = () => ({ path: window.location.pathname, search: window.location.search });

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(current);

  const navigate = useCallback((to: string, opts: { replace?: boolean } = {}) => {
    const now = window.location.pathname + window.location.search;
    if (to === now) return;
    window.history[opts.replace ? 'replaceState' : 'pushState'](null, '', to);
    setLoc(current());
    if (!opts.replace) window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onPop = () => setLoc(current());
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || !href.startsWith('/') || href.startsWith('//') || href.startsWith('/api/')) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;
      e.preventDefault();
      navigate(href);
    };
    window.addEventListener('popstate', onPop);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick);
    };
  }, [navigate]);

  const value = useMemo(() => ({ ...loc, navigate }), [loc, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterState {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter outside RouterProvider');
  return ctx;
}

export function useQueryParam(name: string): string | null {
  const { search } = useRouter();
  return new URLSearchParams(search).get(name);
}

/** Match "/locations/:id" against "/locations/123" -> { id: "123" } */
export function matchPath(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/').filter(Boolean);
  const s = path.replace(/\/+$/, '').split('/').filter(Boolean);
  if (p.length !== s.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < p.length; i += 1) {
    if (p[i].startsWith(':')) {
      try {
        params[p[i].slice(1)] = decodeURIComponent(s[i]);
      } catch {
        return null; // malformed %-escape: no match (shows "not found" instead of crashing)
      }
    }
    else if (p[i] !== s[i]) return null;
  }
  return params;
}

export function Link({ to, children, ...rest }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={to} {...rest}>
      {children}
    </a>
  );
}

export function NavLink({
  to,
  children,
  exact,
  className = '',
  ...rest
}: { to: string; children: ReactNode; exact?: boolean } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { path } = useRouter();
  const active = exact ? path === to : path === to || path.startsWith(`${to}/`);
  return (
    <a href={to} aria-current={active ? 'page' : undefined} className={`${className} ${active ? 'active' : ''}`.trim()} {...rest}>
      {children}
    </a>
  );
}

export function Navigate({ to }: { to: string }) {
  const { navigate } = useRouter();
  useEffect(() => navigate(to, { replace: true }), [to, navigate]);
  return null;
}
