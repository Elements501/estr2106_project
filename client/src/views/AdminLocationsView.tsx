/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Admin: CRUD location data (name, district, latitude/longitude, address, phone).
 * The table and the edit form sit side by side. Deleting a venue also deletes its
 * events, comments, bookings and favourites; the confirmation says how many first.
 */
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { api, type VenueInput } from '../api';
import { EmptyState, PageHeader, Spinner } from '../components/Common';
import { Icon } from '../components/Icon';
import { RatingFigure } from '../components/Stars';
import { useData } from '../state/data';
import { useToast } from '../state/toast';
import type { Impact, Venue } from '../types';
import { districtName, plural } from '../utils/format';

function VenueForm({ initial, onSaved, onDeleted, onDirty }: { initial: Venue | null; onSaved: () => void; onDeleted: () => void; onDirty: (d: boolean) => void }) {
  const toast = useToast();
  const { districts } = useData();
  const [start] = useState(() => ({
    name: initial?.name || '',
    district: initial?.district || '',
    latitude: initial ? String(initial.latitude) : '',
    longitude: initial ? String(initial.longitude) : '',
    address: initial?.address || '',
    phone: initial?.phone || '',
  }));
  const [form, setForm] = useState(start);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [impact, setImpact] = useState<Impact | null | 'loading'>(null);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const dirty = JSON.stringify(form) !== JSON.stringify(start);
  useEffect(() => onDirty(dirty), [dirty, onDirty]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const lat = Number(form.latitude);
    const lng = Number(form.longitude);
    if (!form.name.trim() || !form.district.trim()) return setError('Name and district are required.');
    if (!form.latitude || !(lat >= 22.1 && lat <= 22.6)) return setError('Latitude must be inside Hong Kong (22.1 – 22.6).');
    if (!form.longitude || !(lng >= 113.8 && lng <= 114.5)) return setError('Longitude must be inside Hong Kong (113.8 – 114.5).');
    setBusy(true);
    const body: VenueInput = { ...form, latitude: lat, longitude: lng };
    try {
      if (initial) await api.admin.updateLocation(initial.id, body);
      else await api.admin.createLocation(body);
      toast(initial ? 'Venue saved' : 'Venue created');
      onDirty(false);
      onSaved();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const askDelete = async () => {
    if (!initial) return;
    setImpact('loading');
    try {
      setImpact(await api.admin.locationImpact(initial.id));
    } catch (err) {
      setError((err as Error).message);
      setImpact(null);
    }
  };

  const remove = async () => {
    if (!initial) return;
    setBusy(true);
    try {
      const r = await api.admin.deleteLocation(initial.id);
      toast(`Venue deleted (with ${plural(r.deletedEvents, 'event')})`);
      onDirty(false);
      onDeleted();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
      setImpact(null);
    }
  };

  return (
    <form className="panel admin-form" onSubmit={submit} noValidate aria-labelledby="venue-form-h">
      <h2 id="venue-form-h" className="admin-form-title">
        {initial ? 'Edit venue' : 'New venue'}
      </h2>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      <div className="form-grid">
        <label className="form-field span-2">
          <span>Name *</span>
          <input value={form.name} onChange={set('name')} maxLength={200} />
        </label>
        <label className="form-field span-2">
          <span>District *</span>
          <input value={form.district} onChange={set('district')} maxLength={100} list="district-list" />
          <datalist id="district-list">
            {districts.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </label>
        <label className="form-field">
          <span>Latitude *</span>
          <input type="number" step="0.000001" value={form.latitude} onChange={set('latitude')} />
        </label>
        <label className="form-field">
          <span>Longitude *</span>
          <input type="number" step="0.000001" value={form.longitude} onChange={set('longitude')} />
        </label>
        <p className="form-note span-2">The coordinates place the venue's pin on the map and set its distance in the venue table.</p>
        <label className="form-field span-2">
          <span>Address</span>
          <input value={form.address} onChange={set('address')} maxLength={300} />
        </label>
        <label className="form-field span-2">
          <span>Phone</span>
          <input value={form.phone} onChange={set('phone')} maxLength={50} />
        </label>
      </div>
      <div className="admin-form-actions">
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy && !impact ? 'Saving…' : initial ? 'Save changes' : 'Create venue'}
        </button>
        {initial && !impact && (
          <button type="button" className="btn btn-danger" onClick={askDelete} disabled={busy}>
            <Icon name="trash" size={16} /> Delete
          </button>
        )}
      </div>
      {initial && impact === 'loading' && <p className="muted">Checking what would be deleted…</p>}
      {initial && impact && impact !== 'loading' && (
        <div className="confirm-inline" role="alertdialog" aria-labelledby="del-venue-h">
          <p id="del-venue-h">
            Delete <strong>{initial.name}</strong>? Its {plural(impact.events, 'programme')} go too, with {plural(impact.bookings, 'booking')} and{' '}
            {plural(impact.comments, 'comment')}. {impact.favourites ? `${plural(impact.favourites, 'user')} lose it from their favourites. ` : ''}
            {impact.bookings ? 'Users who booked are told on their My bookings page.' : ''}
          </p>
          <div className="admin-form-actions">
            <button type="button" className="btn btn-danger" onClick={remove} disabled={busy}>
              {busy ? 'Deleting…' : 'Delete venue'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setImpact(null)} disabled={busy}>
              Keep it
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

export default function AdminLocationsView() {
  const { venues, loading, reload, reloadMeta, jersey } = useData();
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<string | 'new'>('new');
  const [formKey, setFormKey] = useState(0);
  const [dirty, setDirty] = useState(false);

  const shown = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return venues.filter((v) => !kw || `${v.name} ${v.district} ${v.address}`.toLowerCase().includes(kw));
  }, [venues, q]);

  const select = (next: string | 'new') => {
    if (dirty && !window.confirm('Discard the changes in the form?')) return;
    setSelected(next);
    setDirty(false);
    setFormKey((k) => k + 1);
    document.querySelector('.admin-form')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const current = selected === 'new' ? null : venues.find((v) => v.id === selected) || null;

  const saved = () => {
    setDirty(false);
    reload();
    reloadMeta();
    // a new venue: back to an empty form; an edited one: show the saved values once loaded
    if (selected === 'new') setFormKey((k) => k + 1);
  };
  const deleted = () => {
    setSelected('new');
    setDirty(false);
    setFormKey((k) => k + 1);
    reload();
    reloadMeta();
  };

  // after a reload the edited venue has new values: rebuild the form from them
  useEffect(() => {
    if (selected !== 'new' && !dirty) setFormKey((k) => k + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venues]);

  // the selected venue was deleted elsewhere (or is gone after a reload)
  useEffect(() => {
    if (selected !== 'new' && venues.length && !venues.some((v) => v.id === selected)) {
      setSelected('new');
      setFormKey((k) => k + 1);
    }
  }, [venues, selected]);

  return (
    <div className="page">
      <PageHeader
        title="Venues"
        icon="building"
        meta={venues.length ? [{ icon: 'building', text: `${shown.length} of ${plural(venues.length, 'venue')}` }] : undefined}
        actions={
          <button className="btn btn-primary" onClick={() => select('new')}>
            <Icon name="plus" /> New venue
          </button>
        }
      >
        Create, view, edit and delete the location data.
      </PageHeader>
      {loading && !venues.length ? (
        <Spinner />
      ) : (
        <>
          <section className="filter-bar">
            <label className="field field-search">
              <Icon name="search" />
              <span className="sr-only">Search venues</span>
              <input type="search" placeholder="Search name, district or address…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
          </section>
          <div className="admin-split">
            <div className="admin-split-main">
              {!venues.length ? (
                <EmptyState icon="building" title="No venues" />
              ) : (
                <div className="table-wrap">
                  <table className="table admin-table admin-venues-table">
                    <thead>
                      <tr>
                        <th className="col-no">No.</th>
                        <th><span className="ico-label"><Icon name="building" size={14} />Venue</span></th>
                        <th className="hide-md"><span className="ico-label"><Icon name="pin" size={14} />District</span></th>
                        <th className="hide-sm"><span className="ico-label"><Icon name="locate" size={14} />Coordinates</span></th>
                        <th className="num"><span className="ico-label"><Icon name="layers" size={14} />Events</span></th>
                        <th className="num hide-md"><span className="ico-label"><Icon name="star" size={14} />Rating</span></th>
                        <th className="num">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((v) => (
                        <tr key={v.id} className={v.id === selected ? 'selected' : ''} aria-selected={v.id === selected}>
                          <td className="col-no jersey-cell">{String(jersey.get(v.id) ?? 0).padStart(2, '0')}</td>
                          <td className="cell-main" data-label="Venue">
                            <a href={`/locations/${v.id}`} className="cell-title">
                              <strong>{v.name}</strong>
                            </a>
                            {v.address && <div className="cell-sub cell-address">{v.address}</div>}
                          </td>
                          <td className="hide-md" data-label="District">{districtName(v.district)}</td>
                          <td className="hide-sm mono nowrap" data-label="Coordinates">
                            {v.latitude.toFixed(5)}, {v.longitude.toFixed(5)}
                          </td>
                          <td className="num" data-label="Events">{v.eventCount}</td>
                          <td className="num hide-md" data-label="Rating">
                            <RatingFigure rating={v.rating} count={v.ratingCount} />
                          </td>
                          <td className="num row-actions">
                            <button className="icon-btn" onClick={() => select(v.id)} aria-label={`Edit ${v.name}`} title="Edit">
                              <Icon name="edit" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {!shown.length && (
                        <tr>
                          <td colSpan={7} className="muted center">
                            No venues match this search.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="admin-split-side">
              <VenueForm key={formKey} initial={current} onSaved={saved} onDeleted={deleted} onDirty={setDirty} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
