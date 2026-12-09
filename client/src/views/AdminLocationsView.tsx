/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Admin: CRUD location data (name, district, latitude/longitude, address, phone).
 * Deleting a venue also deletes its events, comments, bookings and favourites.
 */
import { useState, type FormEvent } from 'react';
import { api, type VenueInput } from '../api';
import { ConfirmDialog, EmptyState, Modal, PageHeader, Spinner } from '../components/Common';
import { Icon } from '../components/Icon';
import { useData } from '../state/data';
import { useToast } from '../state/toast';
import type { Venue } from '../types';

function VenueForm({ initial, onSaved, onClose }: { initial: Venue | null; onSaved: () => void; onClose: () => void }) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: initial?.name || '',
    district: initial?.district || '',
    latitude: initial ? String(initial.latitude) : '',
    longitude: initial ? String(initial.longitude) : '',
    address: initial?.address || '',
    phone: initial?.phone || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const lat = Number(form.latitude);
    const lng = Number(form.longitude);
    if (!form.name.trim() || !form.district.trim()) return setError('Name and district are required.');
    if (!form.latitude || !(lat > 22.1 && lat < 22.6)) return setError('Latitude must be inside Hong Kong (22.1 – 22.6).');
    if (!form.longitude || !(lng > 113.8 && lng < 114.5)) return setError('Longitude must be inside Hong Kong (113.8 – 114.5).');
    setBusy(true);
    const body: VenueInput = { ...form, latitude: lat, longitude: lng };
    try {
      if (initial) await api.admin.updateLocation(initial.id, body);
      else await api.admin.createLocation(body);
      toast(initial ? 'Venue updated' : 'Venue created');
      onSaved();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Modal
      title={initial ? 'Edit venue' : 'New venue'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" form="venue-form" disabled={busy}>
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Create venue'}
          </button>
        </>
      }
    >
      <form id="venue-form" className="form-grid" onSubmit={submit} noValidate>
        {error && (
          <div className="alert alert-error span-2" role="alert">
            {error}
          </div>
        )}
        <label className="form-field span-2">
          <span>Name *</span>
          <input value={form.name} onChange={set('name')} maxLength={200} />
        </label>
        <label className="form-field">
          <span>District *</span>
          <input value={form.district} onChange={set('district')} maxLength={100} />
        </label>
        <label className="form-field">
          <span>Phone</span>
          <input value={form.phone} onChange={set('phone')} maxLength={50} />
        </label>
        <label className="form-field">
          <span>Latitude *</span>
          <input type="number" step="0.000001" value={form.latitude} onChange={set('latitude')} />
        </label>
        <label className="form-field">
          <span>Longitude *</span>
          <input type="number" step="0.000001" value={form.longitude} onChange={set('longitude')} />
        </label>
        <label className="form-field span-2">
          <span>Address</span>
          <input value={form.address} onChange={set('address')} maxLength={300} />
        </label>
      </form>
    </Modal>
  );
}

export default function AdminLocationsView() {
  const { venues, loading, reload, reloadMeta } = useData();
  const toast = useToast();
  const [editing, setEditing] = useState<Venue | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Venue | null>(null);
  const [busy, setBusy] = useState(false);

  const saved = () => {
    setEditing(null);
    reload();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      const r = await api.admin.deleteLocation(deleting.id);
      toast(`Venue deleted (with ${r.deletedEvents} events)`);
      setDeleting(null);
      reload();
      reloadMeta();
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <PageHeader
       
        icon="building"
        title="Manage venues"
        actions={
          <button className="btn btn-primary" onClick={() => setEditing('new')}>
            <Icon name="plus" /> New venue
          </button>
        }
      >
        Create, view, edit and delete the location data.
      </PageHeader>
      {loading && !venues.length ? (
        <Spinner />
      ) : !venues.length ? (
        <EmptyState icon="building" title="No venues" />
      ) : (
        <div className="table-wrap">
          <table className="table admin-table">
            <thead>
              <tr>
                <th><span className="ico-label"><Icon name="building" size={14} />Name</span></th>
                <th><span className="ico-label"><Icon name="pin" size={14} />District</span></th>
                <th className="hide-sm"><span className="ico-label"><Icon name="locate" size={14} />Latitude, longitude</span></th>
                <th className="num"><span className="ico-label"><Icon name="layers" size={14} />Events</span></th>
                <th className="num">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {venues.map((v) => (
                <tr key={v.id}>
                  <td>
                    <a href={`/locations/${v.id}`}>
                      <strong>{v.name}</strong>
                    </a>
                    {v.address && <div className="cell-sub">{v.address}</div>}
                  </td>
                  <td>{v.district}</td>
                  <td className="hide-sm mono">
                    {v.latitude.toFixed(5)}, {v.longitude.toFixed(5)}
                  </td>
                  <td className="num">{v.eventCount}</td>
                  <td className="num row-actions">
                    <button className="icon-btn" onClick={() => setEditing(v)} aria-label={`Edit ${v.name}`} title="Edit">
                      <Icon name="edit" />
                    </button>
                    <button className="icon-btn danger" onClick={() => setDeleting(v)} aria-label={`Delete ${v.name}`} title="Delete">
                      <Icon name="trash" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <VenueForm initial={editing === 'new' ? null : editing} onSaved={saved} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete venue?"
          message={
            <>
              <strong>{deleting.name}</strong> and its {deleting.eventCount} events, comments, bookings and favourites will be deleted permanently.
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
