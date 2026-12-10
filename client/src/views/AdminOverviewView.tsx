/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Admin landing page: this week's numbers, bookings by venue, the most favourited and the
 * lowest rated venues, and the feedback inbox.
 */
import { useEffect, useState } from 'react';
import { api } from '../api';
import { EmptyState, PageHeader, Spinner } from '../components/Common';
import { FeedbackInbox } from '../components/FeedbackInbox';
import type { AdminStats } from '../types';
import { formatDateTime, plural } from '../utils/format';

export default function AdminOverviewView() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.admin
      .stats()
      .then(setStats)
      .catch((e) => setError((e as Error).message));
  }, []);

  const most = Math.max(1, ...(stats?.bookingsByVenue || []).map((b) => b.count));

  return (
    <div className="page">
      <PageHeader
        title="Overview"
        icon="home"
        meta={
          stats
            ? [
                { icon: 'layers', text: `Dataset imported ${formatDateTime(stats.importedAt)}` },
                { icon: 'refresh', text: `Last updated ${formatDateTime(stats.lastUpdated)}` },
              ]
            : undefined
        }
      >
        {stats?.lastAction ? `Last change: ${stats.lastAction}.` : 'This week on CourtSide HK.'}
      </PageHeader>
      {error ? (
        <EmptyState icon="alert" title="Could not load the overview">
          {error}
        </EmptyState>
      ) : !stats ? (
        <Spinner />
      ) : (
        <div className="stack-lg">
          <dl className="stat-row">
            <div>
              <dt>Bookings this week</dt>
              <dd>{stats.bookingsThisWeek}</dd>
            </div>
            <div>
              <dt>Programmes open for booking</dt>
              <dd>
                {stats.programmesOpen} <span className="stat-of">of {stats.programmes}</span>
              </dd>
            </div>
            <div>
              <dt>Comments this week</dt>
              <dd>{stats.commentsThisWeek}</dd>
            </div>
            <div>
              <dt>Users</dt>
              <dd>{stats.users}</dd>
            </div>
          </dl>

          <div className="overview-grid">
            <section className="panel" aria-labelledby="by-venue-h">
              <h2 id="by-venue-h" className="panel-title">
                Bookings by venue, this week
              </h2>
              {stats.bookingsByVenue.length ? (
                <ul className="bar-list">
                  {stats.bookingsByVenue.map((b) => (
                    <li key={b.id}>
                      <a href={`/locations/${b.id}`}>{b.name}</a>
                      <span className="bar" aria-hidden="true">
                        <span style={{ width: `${(b.count / most) * 100}%` }} />
                      </span>
                      <strong>{b.count}</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">No bookings in the last 7 days.</p>
              )}
            </section>
            <section className="panel" aria-labelledby="fav-h">
              <h2 id="fav-h" className="panel-title">
                Most favourited
              </h2>
              {stats.mostFavourited.length ? (
                <ol className="rank-list">
                  {stats.mostFavourited.map((f) => (
                    <li key={f.id}>
                      <a href={`/locations/${f.id}`}>{f.name}</a> <span className="muted">({f.count})</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="muted">No venue has been favourited yet.</p>
              )}
              <h2 className="panel-title panel-title-gap">Lowest rated</h2>
              {stats.lowestRated ? (
                <p>
                  <a href={`/locations/${stats.lowestRated.id}`}>{stats.lowestRated.name}</a>, {stats.lowestRated.rating.toFixed(1)} from{' '}
                  {plural(stats.lowestRated.count, 'rating')}
                </p>
              ) : (
                <p className="muted">No ratings yet.</p>
              )}
            </section>
          </div>

          <section aria-labelledby="inbox-h">
            <div className="section-head">
              <h2 id="inbox-h" className="section-title">
                Feedback inbox {stats.newFeedback > 0 && <span className="section-count">{stats.newFeedback} new</span>}
              </h2>
              <a className="btn btn-ghost btn-sm" href="/admin/feedback">
                Open inbox
              </a>
            </div>
            <FeedbackInbox limit={8} />
          </section>
        </div>
      )}
    </div>
  );
}
