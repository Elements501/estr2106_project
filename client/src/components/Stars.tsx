/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Extra feature: venue ratings. Read-only stars, a compact "★ 4.2 (12)" figure for tables,
 * and a 1-5 star input (a radio group, so it works with the keyboard and screen readers).
 */
import { useId, useState } from 'react';

const STAR = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z';

function Star({ fill, size }: { fill: number; size: number }) {
  // fill: 0..1 (partial stars for averages)
  const id = useId();
  return (
    <svg className="star" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <rect x="0" y="0" width={24 * fill} height="24" />
        </clipPath>
      </defs>
      <path d={STAR} className="star-empty" />
      {fill > 0 && <path d={STAR} className="star-full" clipPath={`url(#${id})`} />}
    </svg>
  );
}

/** Five stars filled to `value` (may be fractional). */
export function Stars({ value, size = 16, label }: { value: number; size?: number; label?: string }) {
  return (
    <span className="stars" role="img" aria-label={label || `${value} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} fill={Math.max(0, Math.min(1, value - i))} size={size} />
      ))}
    </span>
  );
}

/** "★ 4.2 (12)" for tables; a dash when nobody has rated the venue yet. */
export function RatingFigure({ rating, count }: { rating: number | null; count: number }) {
  if (rating === null || !count) {
    return (
      <span className="rating-figure none" title="No ratings yet">
        —
      </span>
    );
  }
  return (
    <span className="rating-figure" title={`${rating.toFixed(1)} out of 5 from ${count} rating${count === 1 ? '' : 's'}`}>
      <Star fill={1} size={14} />
      <strong>{rating.toFixed(1)}</strong>
      <span className="rating-count">({count})</span>
    </span>
  );
}

/** 1-5 star picker. */
export function StarInput({ value, onChange, disabled = false }: { value: number; onChange: (n: number) => void; disabled?: boolean }) {
  const name = useId();
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const words = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
  return (
    <fieldset className="star-input" disabled={disabled} onMouseLeave={() => setHover(0)}>
      <legend className="field-label">Your rating</legend>
      <div className="star-input-row">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= shown ? 'on' : ''} onMouseEnter={() => setHover(n)} title={`${n} star${n === 1 ? '' : 's'}: ${words[n]}`}>
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" />
            <Star fill={n <= shown ? 1 : 0} size={24} />
            <span className="sr-only">
              {n} star{n === 1 ? '' : 's'}
            </span>
          </label>
        ))}
        <span className="star-word">{shown ? words[shown] : 'Choose 1 to 5 stars'}</span>
      </div>
    </fieldset>
  );
}
