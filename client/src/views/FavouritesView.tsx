/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * User action 5: the user's list of favourite locations (stored in MongoDB per user).
 */
import { useEffect, useState } from 'react';
import { api } from '../api';
import { EmptyState, PageHeader, Spinner } from '../components/Common';
import { Icon } from '../components/Icon';
import { RatingFigure } from '../components/Stars';
import { useData } from '../state/data';
import { useToast } from '../state/toast';
import type { Venue } from '../types';
import { districtName, formatKm, plural } from '../utils/format';

export default function FavouritesView() {
  const { setFavourite, withDistance, ref, jersey } = useData();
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
      <PageHeader title="Favourites" icon="star" meta={list ? [{ icon: 'star', text: plural(list.length, 'starred venue') }] : undefined}>
        Venues you starred. Add more with the star in the venue table or on a venue page.
      </PageHeader>
      {error ? (
        <EmptyState icon="alert" title="Could not load favourites">
          {error}
        </EmptyState>
      ) : list === null ? (
        <Spinner />
      ) : list.length === 0 ? (
        <EmptyState title="No favourites yet">
          <p>Star a venue in the venue table to keep it here.</p>
          <a className="btn btn-primary" href="/locations">
            Browse venues
          </a>
        </EmptyState>
      ) : (
        <ul className="roster">
          {list.map((v) => (
            <li key={v.id} className="roster-row">
              <span className="roster-no">{String(jersey.get(v.id) ?? 0).padStart(2, '0')}</span>
              <div className="roster-main">
                <a className="roster-name" href={`/locations/${v.id}`}>
                  {v.name}
                </a>
                <span className="roster-sub">{v.address}</span>
              </div>
              <span className="roster-district">{districtName(v.district)}</span>
              <span className="roster-stat">
                <strong>{v.eventCount}</strong> programmes
              </span>
              <span className="roster-stat">
                <strong>{formatKm(withDistance(v).distance)}</strong> from {ref.label}
              </span>
              <span className="roster-rating">
                <RatingFigure rating={v.rating} count={v.ratingCount} />
              </span>
              <div className="roster-actions">
                <a className="btn btn-ghost btn-sm" href={`/locations/${v.id}`}>
                  Open <Icon name="arrowRight" size={14} />
                </a>
                <button className="icon-btn fav-btn on" onClick={() => remove(v)} aria-label={`Remove ${v.name} from favourites`} title="Remove from favourites">
                  <Icon name="star" filled />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
