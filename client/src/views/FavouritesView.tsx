/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * User action 5: the user's list of favourite locations (stored in MongoDB per user).
 */
import { useEffect, useState } from 'react';
import { api } from '../api';
import { EmptyState, PageHeader, Spinner } from '../components/Common';
import { Icon } from '../components/Icon';
import { useData } from '../state/data';
import { useToast } from '../state/toast';
import type { Venue } from '../types';
import { formatKm, plural } from '../utils/format';

export default function FavouritesView() {
  const { setFavourite, withDistance, ref } = useData();
  const toast = useToast();
  const [list, setList] = useState<Venue[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .favourites()
      .then((r) => setList(r.locations))
      .catch((e) => setError((e as Error).message));
  }, []);

  const remove = async (v: Venue) => {
    try {
      await setFavourite(v.id, false);
      setList((l) => (l || []).filter((x) => x.id !== v.id));
      toast(`Removed ${v.name}`);
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  return (
    <div className="page">
      <PageHeader eyebrow="Your list" title="Favourite venues">
        Venues you starred. Add more with the ☆ button in the venue list or on a venue page.
      </PageHeader>
      {error ? (
        <EmptyState title="Could not load favourites">{error}</EmptyState>
      ) : list === null ? (
        <Spinner />
      ) : list.length === 0 ? (
        <EmptyState icon="star" title="No favourites yet">
          <p>Star a venue to keep it here.</p>
          <a className="btn btn-primary" href="/locations">
            Browse venues
          </a>
        </EmptyState>
      ) : (
        <div className="fav-grid">
          {list.map((v) => (
            <article key={v.id} className="fav-card">
              <div className="fav-card-top">
                <span className="tag">{v.district}</span>
                <button className="icon-btn fav-btn on" onClick={() => remove(v)} aria-label={`Remove ${v.name} from favourites`} title="Remove from favourites">
                  <Icon name="star" filled />
                </button>
              </div>
              <h3>
                <a href={`/locations/${v.id}`}>{v.name}</a>
              </h3>
              <p className="muted">{v.address}</p>
              <div className="fav-stats">
                <span>
                  <Icon name="calendar" size={15} /> {plural(v.eventCount, 'event')}
                </span>
                <span>
                  <Icon name="pin" size={15} /> {formatKm(withDistance(v).distance)} from {ref.label}
                </span>
              </div>
              <a className="btn btn-ghost btn-sm" href={`/locations/${v.id}`}>
                Open venue →
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
