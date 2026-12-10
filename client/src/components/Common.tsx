/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Small reusable UI pieces: loader, empty state, page header, last-updated badge,
 * modal dialog, confirm dialog, error boundary.
 */
import { Component, useEffect, useRef, type ReactNode } from 'react';
import { useRouter } from '../router';
import { useData } from '../state/data';
import { useTheme } from '../state/theme';
import { formatDateTime } from '../utils/format';
import { Icon, type IconName } from './Icon';

/** Loader: a ball bouncing on a short line (a still ball under reduced motion). */
export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="loader" role="status">
      <span className="loader-court" aria-hidden="true">
        <span className="loader-ball" />
      </span>
      <span>{label}</span>
    </div>
  );
}

/** Empty state: an empty court with the ball resting on the centre spot. */
export function EmptyState({ icon, title, children }: { icon?: IconName; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <svg className="empty-court" viewBox="0 0 120 64" aria-hidden="true">
        <rect x="1" y="1" width="118" height="62" />
        <line x1="60" y1="1" x2="60" y2="63" />
        <circle cx="60" cy="32" r="10" />
        <rect x="1" y="20" width="18" height="24" />
        <rect x="101" y="20" width="18" height="24" />
        <circle className="empty-ball" cx="60" cy="32" r="4.5" />
      </svg>
      <h2 className="empty-title">
        {icon && <Icon name={icon} size={18} />}
        {title}
      </h2>
      {children && <div className="empty-body">{children}</div>}
    </div>
  );
}

/** The header band's WebGL light layer, loaded lazily; the painted floor shows without it. */
// The overhead-light shader read as grey smudges on the plain page grounds, so it is off;
// the court and the light live in the login scene and the lucky draw instead.
const SHOW_HEADER_LIGHT = false;

function HeaderLight() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { resolved } = useTheme();
  useEffect(() => {
    let handle: { stop: () => void } | null = null;
    let cancelled = false;
    const dark = resolved === 'dark';
    import('../fx/headerFloor')
      .then(({ startHeaderFloor }) => {
        if (!cancelled && ref.current) handle = startHeaderFloor(ref.current, { strength: dark ? 1 : 0.9 });
      })
      .catch(() => {
        /* no light layer: the floor still shows */
      });
    return () => {
      cancelled = true;
      handle?.stop();
    };
  }, [resolved]);
  // a fresh canvas per theme: stopping the shader releases the old canvas's WebGL context
  return <canvas key={resolved} ref={ref} className="header-light" aria-hidden="true" />;
}

/**
 * Page header: the "you are here" ball, the display title, then a line of live counts
 * and a short description. User pages get the WebGL light band; admin pages stay calm.
 */
export interface MetaItem {
  icon: IconName;
  text: ReactNode;
}

/**
 * Painted court markings behind the page header: centre line, centre circle with the
 * ball on its spot, and a basketball key with its three-point arc. Right-anchored
 * (xMaxYMid slice), so the left side stays clear for the heading at every width.
 */
function CourtLines() {
  return (
    <svg className="court-lines" viewBox="0 0 1000 220" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke">
        <path d="M620 0V220" vectorEffect="non-scaling-stroke" />
        <circle cx="620" cy="110" r="58" vectorEffect="non-scaling-stroke" />
        <path d="M1000 50H850V170H1000" vectorEffect="non-scaling-stroke" />
        <path d="M850 50A60 60 0 0 0 850 170" vectorEffect="non-scaling-stroke" />
        <path d="M858 0A190 190 0 0 0 858 220" vectorEffect="non-scaling-stroke" />
      </g>
      <circle className="court-ball" cx="620" cy="110" r="11" />
    </svg>
  );
}

/** Narrow headers: a half centre circle along the baseline with the ball on its spot, below the text. */
function CourtStrip() {
  return (
    <svg className="court-strip" viewBox="0 0 400 56" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <path d="M154 56A46 46 0 0 1 246 56" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <circle className="court-ball" cx="200" cy="40" r="9" />
    </svg>
  );
}

export function PageHeader({
  title,
  icon,
  meta,
  children,
  actions,
}: {
  title: ReactNode;
  icon?: IconName;
  meta?: ReactNode | MetaItem[];
  children?: ReactNode;
  actions?: ReactNode;
}) {
  const { path } = useRouter();
  const lit = !path.startsWith('/admin');
  return (
    <header className={`page-header court-header ${lit ? 'lit' : ''}`}>
      {lit && SHOW_HEADER_LIGHT && <HeaderLight />}
      <CourtLines />
      <CourtStrip />
      <div className="page-title">
        <h1>
          {icon && <Icon name={icon} size={34} className="page-icon" />}
          {title}
        </h1>
        {meta && (
          <p className="page-meta">
            {Array.isArray(meta)
              ? meta.map((m, i) => (
                  <span key={i} className="meta-item">
                    <Icon name={m.icon} size={16} />
                    {m.text}
                  </span>
                ))
              : meta}
          </p>
        )}
        {children && <p className="page-sub">{children}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

/** "Data last updated" - when the dataset was imported or last modified by an admin. */
export function LastUpdated({ compact = false }: { compact?: boolean }) {
  const { meta } = useData();
  const title = meta?.lastAction ? `Last change: ${meta.lastAction}` : undefined;
  return (
    <span className={`last-updated ${compact ? 'compact' : ''}`} title={title}>
      <Icon name="refresh" size={14} />
      <span>
        {compact ? 'Updated ' : 'Data last updated '}
        <strong>{formatDateTime(meta?.lastUpdated)}</strong>
      </span>
    </span>
  );
}

// open dialogs, innermost last: only the top one reacts to Esc and Tab
const modalStack: number[] = [];
let modalSeq = 0;

export function Modal({ title, onClose, children, footer, wide = false }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  // the latest onClose, so a parent re-render does not re-run the setup (and steal focus)
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const id = ++modalSeq;
    modalStack.push(id);
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>('input, select, textarea, button:not(.modal-close)');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (modalStack[modalStack.length - 1] !== id) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeRef.current();
        return;
      }
      // keep Tab inside the dialog
      if (e.key === 'Tab' && ref.current) {
        const items = [...ref.current.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')];
        if (!items.length) return;
        const firstEl = items[0];
        const lastEl = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      modalStack.splice(modalStack.indexOf(id), 1);
      if (!modalStack.length) document.body.classList.remove('modal-open');
      if (prev && document.contains(prev)) prev.focus?.();
    };
  }, []);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeRef.current()}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn modal-close" onClick={() => closeRef.current()} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Working…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="confirm-msg">{message}</div>
    </Modal>
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <EmptyState icon="alert" title="Something went wrong">
          <p>{this.state.error.message}</p>
          <button className="btn" onClick={() => window.location.reload()}>
            Reload the page
          </button>
        </EmptyState>
      );
    }
    return this.props.children;
  }
}
