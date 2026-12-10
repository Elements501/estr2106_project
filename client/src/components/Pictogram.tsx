/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Sport pictograms (one per activity family), drawn on a 24px grid with one stroke
 * weight, plus the activity chip that pairs pictogram + hue + label.
 */
import { FAMILIES, familyOf, type Family } from '../utils/activity';

const GLYPHS: Record<Family, string> = {
  // shuttlecock: cork + feather skirt
  racket: 'M12 21a2.6 2.6 0 0 0 2.6-2.6V17H9.4v1.4A2.6 2.6 0 0 0 12 21zM9.4 17 6 4.5M14.6 17 18 4.5M12 17V4M6 4.5h12M7.6 10.5h8.8',
  // ball with seams
  team: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM3 12h18M12 3v18M5.6 5.6c3 2.8 3 10 0 12.8M18.4 5.6c-3 2.8-3 10 0 12.8',
  // figure mid-step
  dance: 'M13 5.5a1.8 1.8 0 1 0 0-3.6a1.8 1.8 0 0 0 0 3.6zM7 10.5l4-2.5 3 1.5 3.5-2M11 8l-1 6 4 3 1 5M10 14l-3.5 3.5-2 .5',
  // dumbbell
  fitness: 'M3 9.5v5M6 7.5v9M18 7.5v9M21 9.5v5M6 12h12',
  // open palm
  mindbody: 'M7 13V7.5a1.3 1.3 0 0 1 2.6 0V12M9.6 11V5.3a1.3 1.3 0 0 1 2.6 0V11M12.2 11V6a1.3 1.3 0 0 1 2.6 0v5.5M14.8 11.5V8.5a1.3 1.3 0 0 1 2.6 0V15a6 6 0 0 1-6 6h-.6a5.5 5.5 0 0 1-4.6-2.5L3.8 14.6a1.4 1.4 0 0 1 2.3-1.6L7 14',
  // two figures
  community: 'M8.5 9a2.5 2.5 0 1 0 0-5a2.5 2.5 0 0 0 0 5zM3.5 20v-2.5a5 5 0 0 1 10 0V20M16 10a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM15 13.6a4.3 4.3 0 0 1 5.5 4.1V20',
};

export function Pictogram({ family, size = 16, color }: { family: Family; size?: number; color?: string }) {
  return (
    <svg
      className="picto"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color || FAMILIES[family].color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={GLYPHS[family]} />
    </svg>
  );
}

/** Activity chip: pictogram in the family hue + the real activity type as the label. */
export function ActivityChip({ type }: { type: string }) {
  if (!type) return null;
  const fam = familyOf(type);
  return (
    <span className="code-chip" title={`${FAMILIES[fam].label}: ${type}`} style={{ '--fam': FAMILIES[fam].color } as React.CSSProperties}>
      <Pictogram family={fam} size={14} />
      <span>{type}</span>
    </span>
  );
}
