/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Admin action 1: CRUD stored event details in the local database.
 * Create / read (searchable, paginated table) / update / delete, each with validation.
 * The table and the edit form sit side by side; the form also holds the in-app booking
 * settings (places, when booking opens and closes) and the attendee list.
 */
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { api, type EventInput } from '../api';
import { EmptyState, LastUpdated, Modal, PageHeader, Spinner } from '../components/Common';
import { bookingLine } from '../components/EventCard';
import { Icon } from '../components/Icon';
import { useData } from '../state/data';
import { useToast } from '../state/toast';
import type { Attendee, BookingState, EventItem } from '../types';
import { eventTimes, formatDate, formatDateTime, hasEnded } from '../utils/format';

const PAGE_SIZE = 15;
const PRESENTER = 'Leisure and Cultural Services Department';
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
  presenter: PRESENTER,
  targetGroup: '',
  minAge: '',
  maxAge: '',
  fee: '',
  quota: '',
  placesLeft: '',
  enrolMethod: '',
  url: '',
  bookingOpens: '',
  bookingCloses: '',
};

/** ISO time -> value for <input type="datetime-local"> (local time) */
function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** <input type="datetime-local"> value -> ISO time ('' stays '') */
function fromLocalInput(v: string): string {
  if (!v) return '';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

interface FormState {
  fields: Record<string, string>;
  bookingEnabled: boolean;
}

function toForm(e: EventItem | null, venueId: string): FormState {
  if (!e) return { fields: { ...EMPTY, venueId }, bookingEnabled: true };
  const fields: Record<string, string> = {};
  for (const k of Object.keys(EMPTY)) {
    const v = (e as unknown as Record<string, unknown>)[k];
    fields[k] = v === null || v === undefined ? '' : String(v);
  }
  fields.bookingOpens = toLocalInput(e.bookingOpens);
  fields.bookingCloses = toLocalInput(e.bookingCloses);
  return { fields, bookingEnabled: e.bookingEnabled };
}

/** What users would see with the settings in the form (same rules as the server). */
function previewEvent(form: FormState, current: EventItem | null): EventItem {
  const f = form.fields;
  const quota = f.quota === '' ? null : Number(f.quota);
  const placesLeft = f.placesLeft === '' ? null : Number(f.placesLeft);
  const capacity = quota !== null && quota > 0 ? quota : placesLeft;
  const taken = current?.bookingCount || 0;
  const opens = fromLocalInput(f.bookingOpens) || null;
  const closes = fromLocalInput(f.bookingCloses) || null;
  const now = Date.now();
  const dates = { startDate: f.startDate, endDate: f.endDate };
  let state: BookingState = 'open';
  if (!form.bookingEnabled) state = 'off';
  else if (hasEnded(dates)) state = 'closed';
  else if (opens && new Date(opens).getTime() > now) state = 'not-open';
  else if (closes && new Date(closes).getTime() <= now) state = 'closed';
  else if (capacity !== null && taken >= capacity) state = 'full';
  return { ...(current || ({} as EventItem)), ...dates, capacity, bookingCount: taken, bookingOpens: opens, bookingCloses: closes, bookingState: state };
}

const STATE_WORD: Record<BookingState, string> = { open: 'Open', off: 'Off', 'not-open': 'Not open yet', closed: 'Closed', full: 'Full' };

function AttendeeList({ event, onClose }: { event: EventItem; onClose: () => void }) {
  const [list, setList] = useState<Attendee[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.admin
      .attendees(event.id)
      .then((r) => setList(r.bookings))
      .catch((e) => setError((e as Error).message));
  }, [event.id]);
  const places = (list || []).reduce((n, a) => n + a.people, 0);
  return (
    <Modal title={`Attendees: ${event.title}`} onClose={onClose} wide>
      {error ? (
        <div className="alert alert-error">{error}</div>
      ) : list === null ? (
        <Spinner />
      ) : list.length === 0 ? (
        <p className="muted">Nobody has booked this programme yet.</p>
      ) : (
        <>
          <p className="muted">
            {list.length} booking{list.length === 1 ? '' : 's'}, {places} place{places === 1 ? '' : 's'}
            {event.capacity !== null ? ` of ${event.capacity}` : ''}.
          </p>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Full name</th>
                  <th>Phone</th>
                  <th className="num">People</th>
                  <th className="hide-sm">User</th>
                  <th className="hide-sm">Booked</th>
                </tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.fullName || '—'}</strong>
                    </td>
                    <td>{a.phone ? <a href={`tel:${a.phone.replace(/\s/g, '')}`}>{a.phone}</a> : '—'}</td>
                    <td className="num">{a.people}</td>
                    <td className="hide-sm">{a.username}</td>
                    <td className="hide-sm">{formatDateTime(a.bookedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Modal>
  );
}

function EventForm({
  initial,
  onSaved,
  onDeleted,
  onDirty,
}: {
  initial: EventItem | null;
  onSaved: (e: EventItem) => void;
  onDeleted: (id: string) => void;
  onDirty: (dirty: boolean) => void;
}) {
  const { venues } = useData();
  const toast = useToast();
  const [start] = useState(() => toForm(initial, venues[0]?.id || ''));
  const [form, setForm] = useState<FormState>(start);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [attendees, setAttendees] = useState(false);
  const f = form.fields;
  const set = (k: string) => (e: { target: { value: string } }) => setForm((s) => ({ ...s, fields: { ...s.fields, [k]: e.target.value } }));

  const dirty = JSON.stringify(form) !== JSON.stringify(start);
  useEffect(() => onDirty(dirty), [dirty, onDirty]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!f.title.trim() || !f.venueId || !f.startDate) {
      setError('Title, venue and start date are required.');
      return;
    }
    const opens = fromLocalInput(f.bookingOpens);
    const closes = fromLocalInput(f.bookingCloses);
    if (opens && closes && closes <= opens) {
      setError('Booking must close after it opens.');
      return;
    }
    setBusy(true);
    try {
      const body: EventInput = { ...f, bookingOpens: opens || null, bookingCloses: closes || null, bookingEnabled: form.bookingEnabled };
      const r = initial ? await api.admin.updateEvent(initial.id, body) : await api.admin.createEvent(body);
      toast(initial ? 'Programme saved' : 'Programme created');
      onDirty(false);
      onSaved(r.event);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!initial) return;
    setBusy(true);
    try {
      await api.admin.deleteEvent(initial.id);
      toast('Programme deleted');
      onDirty(false);
      onDeleted(initial.id);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
      setConfirming(false);
    }
  };

  const field = (k: string, label: string, props: Record<string, unknown> = {}) => (
    <label className="form-field">
      <span>{label}</span>
      <input value={f[k]} onChange={set(k)} {...props} />
    </label>
  );

  const preview = previewEvent(form, initial);

  return (
    <form className="panel admin-form" onSubmit={submit} noValidate aria-labelledby="event-form-h">
      <h2 id="event-form-h" className="admin-form-title">
        {initial ? 'Edit programme' : 'New programme'}
      </h2>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      <div className="form-grid">
        <div className="span-2">{field('title', 'Title *', { required: true, maxLength: 300 })}</div>
        <label className="form-field span-2">
          <span>Venue *</span>
          <select value={f.venueId} onChange={set('venueId')} required>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        {field('startDate', 'Start date *', { type: 'date', required: true })}
        {field('endDate', 'End date', { type: 'date' })}
        {field('startTime', 'Starts', { type: 'time' })}
        {field('endTime', 'Ends', { type: 'time' })}
        <label className="form-field span-2">
          <span>Description</span>
          <textarea rows={3} value={f.description} onChange={set('description')} maxLength={3000} />
        </label>
        {field('activityType', 'Activity type', { placeholder: 'e.g. Badminton' })}
        {field('days', 'Days', { placeholder: 'e.g. Mon, Wed' })}
        {field('targetGroup', 'Target group', { placeholder: 'e.g. General' })}
        {field('fee', 'Fee (HK$)', { type: 'number', min: 0, step: '0.1' })}
        {field('minAge', 'Min age', { type: 'number', min: 0, max: 120 })}
        {field('maxAge', 'Max age', { type: 'number', min: 0, max: 199, title: '199 means no upper limit (LCSD data)' })}
        <label className="form-field">
          <span>Enrolment method</span>
          <select value={f.enrolMethod} onChange={set('enrolMethod')}>
            <option value="">—</option>
            <option value="FCFS">FCFS (first come, first served)</option>
            <option value="BALLOT">BALLOT</option>
            <option value="WALKIN">WALKIN</option>
          </select>
        </label>
        {field('placesLeft', 'LCSD places left', { type: 'number', min: 0 })}
        <div className="span-2">{field('presenter', 'Provider')}</div>
        <div className="span-2">{field('url', 'Programme URL', { type: 'url', placeholder: 'https://…' })}</div>
      </div>

      <fieldset className="form-section">
        <legend>Booking</legend>
        <label className="check">
          <input type="checkbox" checked={form.bookingEnabled} onChange={(e) => setForm((s) => ({ ...s, bookingEnabled: e.target.checked }))} />
          Take bookings on CourtSide HK
        </label>
        {form.bookingEnabled && (
          <div className="form-grid">
            <div className="span-2">{field('quota', 'Places (quota)', { type: 'number', min: 0, placeholder: 'Empty = LCSD places left, or no limit' })}</div>
            {field('bookingOpens', 'Booking opens', { type: 'datetime-local' })}
            {field('bookingCloses', 'Booking closes', { type: 'datetime-local' })}
          </div>
        )}
        <p className="form-note">
          Users see: <strong>{bookingLine(preview)}</strong>. The booking form asks for full name, phone and number of people (1 to 3).
        </p>
        {initial && (
          <p className="form-note">
            {initial.bookingsMade} booking{initial.bookingsMade === 1 ? '' : 's'} so far ({initial.bookingCount} place{initial.bookingCount === 1 ? '' : 's'}).{' '}
            <button type="button" className="link-btn" onClick={() => setAttendees(true)}>
              View attendee list
            </button>
          </p>
        )}
      </fieldset>

      <div className="admin-form-actions">
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy && !confirming ? 'Saving…' : initial ? 'Save changes' : 'Create programme'}
        </button>
        {initial && !confirming && (
          <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)} disabled={busy}>
            <Icon name="trash" size={16} /> Delete
          </button>
        )}
      </div>
      {initial && confirming && (
        <div className="confirm-inline" role="alertdialog" aria-labelledby="del-ev-h">
          <p id="del-ev-h">
            Delete <strong>{initial.title}</strong>?{' '}
            {initial.bookingsMade
              ? `Its ${initial.bookingsMade} booking${initial.bookingsMade === 1 ? '' : 's'} will be cancelled and the users told on their My bookings page.`
              : 'Nobody has booked it.'}{' '}
            Its likes go too.
          </p>
          <div className="admin-form-actions">
            <button type="button" className="btn btn-danger" onClick={remove} disabled={busy}>
              {busy ? 'Deleting…' : 'Delete programme'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)} disabled={busy}>
              Keep it
            </button>
          </div>
        </div>
      )}
      {attendees && initial && <AttendeeList event={initial} onClose={() => setAttendees(false)} />}
    </form>
  );
}

export default function AdminEventsView() {
  const { venues, reload, reloadMeta } = useData();
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [venue, setVenue] = useState('');
  const [page, setPage] = useState(0);
  // the programme in the form: an event, or 'new'; the key re-creates the form on change
  const [selected, setSelected] = useState<EventItem | 'new'>('new');
  const [formKey, setFormKey] = useState(0);
  const [dirty, setDirty] = useState(false);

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
  const current = Math.min(page, pages - 1);
  const slice = shown.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  // venue event counts + last-updated time change after every write
  const afterWrite = () => {
    reload();
    reloadMeta();
  };

  const select = (next: EventItem | 'new') => {
    if (dirty && !window.confirm('Discard the changes in the form?')) return;
    setSelected(next);
    setDirty(false);
    setFormKey((k) => k + 1);
    document.querySelector('.admin-form')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const saved = (e: EventItem) => {
    setEvents((list) => {
      const l = list || [];
      return l.some((x) => x.id === e.id) ? l.map((x) => (x.id === e.id ? e : x)) : [e, ...l];
    });
    setSelected(e);
    setDirty(false);
    setFormKey((k) => k + 1);
    afterWrite();
  };

  const deleted = (id: string) => {
    setEvents((l) => (l || []).filter((x) => x.id !== id));
    setSelected('new');
    setDirty(false);
    setFormKey((k) => k + 1);
    afterWrite();
  };

  const selectedId = selected === 'new' ? null : selected.id;

  return (
    <div className="page">
      <PageHeader
        title="Programmes"
        icon="calendar"
        meta={events ? [{ icon: 'layers', text: `${shown.length} of ${events.length} events` }] : undefined}
        actions={
          <>
            <LastUpdated compact />
            <button className="btn btn-primary" onClick={() => select('new')} disabled={!venues.length}>
              <Icon name="plus" /> New programme
            </button>
          </>
        }
      >
        Create, view, edit and delete the events stored in the local database, and set how they take bookings.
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
          </section>

          <div className="admin-split">
            <div className="admin-split-main">
              <div className="table-wrap">
                <table className="table admin-table admin-events-table">
                  <thead>
                    <tr>
                      <th><span className="ico-label"><Icon name="layers" size={14} />Programme</span></th>
                      <th><span className="ico-label"><Icon name="calendar" size={14} />Dates</span></th>
                      <th className="hide-sm"><span className="ico-label"><Icon name="clock" size={14} />Time</span></th>
                      <th className="hide-md"><span className="ico-label"><Icon name="ticket" size={14} />Booking</span></th>
                      <th className="num hide-md"><span className="ico-label"><Icon name="ball" size={14} />Likes</span></th>
                      <th className="num">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {slice.map((e) => (
                      <tr key={e.id} className={e.id === selectedId ? 'selected' : ''} aria-selected={e.id === selectedId}>
                        <td className="cell-main" data-label="Programme">
                          <strong className="cell-title">{e.title}</strong>
                          <div className="cell-meta">
                            <span className="ico-label">
                              <Icon name="pin" size={13} />
                              {e.venueName.replace(/ Sports Centre$/i, '')}
                            </span>
                            {e.activityNo && (
                              <span className="ico-label mono">
                                <Icon name="tag" size={13} />
                                {e.activityNo}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="cell-dates" data-label="Dates">
                          <span className="nowrap">{formatDate(e.startDate) || 'To be confirmed'}</span>
                          {e.endDate && e.endDate !== e.startDate && <span className="cell-sub nowrap">to {formatDate(e.endDate)}</span>}
                        </td>
                        <td className="hide-sm nowrap" data-label="Time">{eventTimes(e) || '—'}</td>
                        <td className="hide-md" data-label="Booking">
                          <span className="booking-cell">
                            <span className={`tag booking-${e.bookingState}`}>{STATE_WORD[e.bookingState]}</span>
                            <span className="nowrap muted">
                              {e.bookingCount}
                              {e.capacity !== null ? `/${e.capacity}` : ''}
                            </span>
                          </span>
                        </td>
                        <td className="num hide-md" data-label="Likes">{e.likeCount}</td>
                        <td className="num row-actions">
                          <button className="icon-btn" onClick={() => select(e)} aria-label={`Edit ${e.title}`} title="Edit">
                            <Icon name="edit" />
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
                  <button className="btn btn-sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
                    Previous
                  </button>
                  <span>
                    Page {current + 1} of {pages}
                  </span>
                  <button className="btn btn-sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
                    Next
                  </button>
                </nav>
              )}
            </div>
            <div className="admin-split-side">
              {venues.length ? (
                <EventForm key={formKey} initial={selected === 'new' ? null : selected} onSaved={saved} onDeleted={deleted} onDirty={setDirty} />
              ) : (
                <EmptyState title="No venues">Add a venue first.</EmptyState>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
