/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Admin action 1: CRUD stored event details in the local database.
 * Create / read (searchable, paginated table) / update / delete, each with validation.
 */
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { api, type EventInput } from '../api';
import { ConfirmDialog, EmptyState, LastUpdated, Modal, PageHeader, Spinner } from '../components/Common';
import { Icon } from '../components/Icon';
import { useData } from '../state/data';
import { useToast } from '../state/toast';
import type { EventItem } from '../types';
import { eventDates, eventTimes } from '../utils/format';

const PAGE_SIZE = 15;
const EMPTY: Record<string, string> = {
  title: '',
  venueId: '',
  activityType: '',
  startDate: '',
  endDate: '',
  days: '',
  startTime: '',
  endTime: '',
  description: '',
  presenter: 'Leisure and Cultural Services Department',
  targetGroup: '',
  minAge: '',
  maxAge: '',
  fee: '',
  quota: '',
  placesLeft: '',
  enrolMethod: '',
  url: '',
};

function toForm(e: EventItem): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of Object.keys(EMPTY)) {
    const v = (e as unknown as Record<string, unknown>)[k];
    out[k] = v === null || v === undefined ? '' : String(v);
  }
  return out;
}

function EventForm({ initial, onSaved, onClose }: { initial: EventItem | null; onSaved: (e: EventItem) => void; onClose: () => void }) {
  const { venues } = useData();
  const toast = useToast();
  const [form, setForm] = useState<Record<string, string>>(() => (initial ? toForm(initial) : { ...EMPTY, venueId: venues[0]?.id || '' }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim() || !form.venueId || !form.startDate) {
      setError('Title, venue and start date are required.');
      return;
    }
    setBusy(true);
    try {
      const body = form as unknown as EventInput;
      const r = initial ? await api.admin.updateEvent(initial.id, body) : await api.admin.createEvent(body);
      toast(initial ? 'Event updated' : 'Event created');
      onSaved(r.event);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const field = (k: string, label: string, props: Record<string, unknown> = {}) => (
    <label className="form-field">
      <span>{label}</span>
      <input value={form[k]} onChange={set(k)} {...props} />
    </label>
  );

  return (
    <Modal
      title={initial ? 'Edit event' : 'New event'}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" form="event-form" disabled={busy}>
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Create event'}
          </button>
        </>
      }
    >
      <form id="event-form" className="form-grid" onSubmit={submit} noValidate>
        {error && (
          <div className="alert alert-error span-2" role="alert">
            {error}
          </div>
        )}
        <div className="span-2">{field('title', 'Title *', { required: true, maxLength: 300 })}</div>
        <label className="form-field">
          <span>Venue *</span>
          <select value={form.venueId} onChange={set('venueId')} required>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        {field('activityType', 'Activity type', { placeholder: 'e.g. Badminton' })}
        {field('startDate', 'Start date *', { type: 'date', required: true })}
        {field('endDate', 'End date', { type: 'date' })}
        {field('startTime', 'Start time', { type: 'time' })}
        {field('endTime', 'End time', { type: 'time' })}
        {field('days', 'Days', { placeholder: 'e.g. Mon, Wed' })}
        {field('targetGroup', 'Target group', { placeholder: 'e.g. General' })}
        {field('minAge', 'Min age', { type: 'number', min: 0, max: 120 })}
        {field('maxAge', 'Max age', { type: 'number', min: 0, max: 120 })}
        {field('fee', 'Fee (HK$)', { type: 'number', min: 0, step: '0.1' })}
        {field('quota', 'Quota', { type: 'number', min: 0 })}
        {field('placesLeft', 'Places left', { type: 'number', min: 0 })}
        <label className="form-field">
          <span>Enrolment method</span>
          <select value={form.enrolMethod} onChange={set('enrolMethod')}>
            <option value="">—</option>
            <option value="FCFS">FCFS (first come, first served)</option>
            <option value="BALLOT">BALLOT</option>
            <option value="WALKIN">WALKIN</option>
          </select>
        </label>
        <div className="span-2">{field('presenter', 'Presenter / provider')}</div>
        <label className="form-field span-2">
          <span>Description</span>
          <textarea rows={4} value={form.description} onChange={set('description')} maxLength={3000} />
        </label>
        <div className="span-2">{field('url', 'Programme URL', { type: 'url', placeholder: 'https://…' })}</div>
      </form>
    </Modal>
  );
}

export default function AdminEventsView() {
  const { venues, reload, reloadMeta } = useData();
  const toast = useToast();
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [venue, setVenue] = useState('');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<EventItem | 'new' | null>(null);
  const [deleting, setDeleting] = useState<EventItem | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.admin
      .events()
      .then((r) => setEvents(r.events))
      .catch((e) => setError((e as Error).message));
  }, []);
  useEffect(() => setPage(0), [q, venue]);

  const shown = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return (events || []).filter(
      (e) => (!venue || e.venueId === venue) && (!kw || `${e.title} ${e.activityType} ${e.venueName} ${e.activityNo}`.toLowerCase().includes(kw))
    );
  }, [events, q, venue]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const slice = shown.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  // venue event counts + last-updated time change after every write
  const afterWrite = () => {
    reload();
    reloadMeta();
  };

  const saved = (e: EventItem) => {
    setEvents((list) => {
      const l = list || [];
      return l.some((x) => x.id === e.id) ? l.map((x) => (x.id === e.id ? e : x)) : [e, ...l];
    });
    setEditing(null);
    afterWrite();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.admin.deleteEvent(deleting.id);
      setEvents((l) => (l || []).filter((x) => x.id !== deleting.id));
      toast('Event deleted');
      setDeleting(null);
      afterWrite();
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <PageHeader
       
        icon="calendar"
        title="Manage events"
        actions={
          <>
            <LastUpdated compact />
            <button className="btn btn-primary" onClick={() => setEditing('new')} disabled={!venues.length}>
              <Icon name="plus" /> New event
            </button>
          </>
        }
      >
        Create, view, edit and delete the events stored in the local database.
      </PageHeader>

      {error ? (
        <EmptyState title="Could not load events">{error}</EmptyState>
      ) : events === null ? (
        <Spinner />
      ) : (
        <>
          <section className="filter-bar">
            <label className="field field-search">
              <Icon name="search" />
              <span className="sr-only">Search</span>
              <input type="search" placeholder="Search title, type, venue or activity no…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label ico-label"><Icon name="building" size={14} />Venue</span>
              <select value={venue} onChange={(e) => setVenue(e.target.value)}>
                <option value="">All venues</option>
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="filter-summary">
              <span>
                <strong>{shown.length}</strong> of {events.length} events
              </span>
            </div>
          </section>

          <div className="table-wrap">
            <table className="table admin-table">
              <thead>
                <tr>
                  <th><span className="ico-label"><Icon name="calendar" size={14} />Title</span></th>
                  <th className="hide-sm"><span className="ico-label"><Icon name="building" size={14} />Venue</span></th>
                  <th><span className="ico-label"><Icon name="calendar" size={14} />Date</span></th>
                  <th className="hide-sm"><span className="ico-label"><Icon name="clock" size={14} />Time</span></th>
                  <th className="num hide-sm"><span className="ico-label"><Icon name="heart" size={14} />Likes</span></th>
                  <th className="num">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {slice.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <strong>{e.title}</strong>
                      <div className="cell-sub">
                        {e.activityType}
                        {e.activityNo && ` · ${e.activityNo}`}
                      </div>
                    </td>
                    <td className="hide-sm">{e.venueName}</td>
                    <td>{eventDates(e)}</td>
                    <td className="hide-sm">{eventTimes(e) || '—'}</td>
                    <td className="num hide-sm">{e.likeCount}</td>
                    <td className="num row-actions">
                      <button className="icon-btn" onClick={() => setEditing(e)} aria-label={`Edit ${e.title}`} title="Edit">
                        <Icon name="edit" />
                      </button>
                      <button className="icon-btn danger" onClick={() => setDeleting(e)} aria-label={`Delete ${e.title}`} title="Delete">
                        <Icon name="trash" />
                      </button>
                    </td>
                  </tr>
                ))}
                {!slice.length && (
                  <tr>
                    <td colSpan={6} className="muted center">
                      No events found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <nav className="pager" aria-label="Pages">
              <button className="btn btn-sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <span>
                Page {page + 1} of {pages}
              </span>
              <button className="btn btn-sm" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </nav>
          )}
        </>
      )}

      {editing && <EventForm initial={editing === 'new' ? null : editing} onSaved={saved} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete event?"
          message={
            <>
              <strong>{deleting.title}</strong> at {deleting.venueName} will be removed permanently, together with its bookings.
            </>
          }
          busy={busy}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
