/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Activity families: every LCSD activity type maps to one family, and each family owns
 * one colour code and one pictogram. Chips, filters and lists all read this table, so
 * the codes can never drift apart.
 */

export type Family = 'racket' | 'team' | 'dance' | 'fitness' | 'mindbody' | 'community';

export const FAMILIES: Record<Family, { label: string; color: string }> = {
  racket: { label: 'Racket', color: '#5aa0e6' },
  team: { label: 'Team & ball', color: '#e0773b' },
  dance: { label: 'Dance', color: '#c07ad6' },
  fitness: { label: 'Fitness', color: '#8cc56f' },
  mindbody: { label: 'Mind & body', color: '#d9c58a' },
  community: { label: 'Community', color: '#9fb0aa' },
};

const RULES: [RegExp, Family][] = [
  [/badminton|tennis|squash|table-tennis|racket/i, 'racket'],
  [/basketball|volleyball|football|soccer|handball|gateball|bowls|golf|netball|hockey|futsal|rugby/i, 'team'],
  [/dance|jazz|ballet|aerobic|zumba/i, 'dance'],
  [/fitness|gym|equipment|weight|circuit/i, 'fitness'],
  [/tai chi|baduanjin|yoga|stretch|pilates|qigong|meditat/i, 'mindbody'],
];

export function familyOf(activityType: string | null | undefined): Family {
  const t = activityType || '';
  for (const [re, fam] of RULES) if (re.test(t)) return fam;
  return 'community';
}
