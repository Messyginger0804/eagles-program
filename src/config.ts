export const SITE_TITLE = 'WH Eagles Game Day';
/** Path under public/ of the team logo (base is added by <Logo>). null = styled WH monogram. */
export const LOGO_SRC: string | null = '/brand/eagle-240.png';
export const THEME_COLOR = '#050F25';
export const TAGLINE = 'THE HUTCH IS TOO MUCH';
export const INDEXABLE = false;
/** No public contact yet; do not invent one. */
export const REMOVAL_CONTACT: string | null = null;
export const MAXPREPS_TEAM_URL =
  'https://www.maxpreps.com/tx/dallas/wilmer-hutchins-eagles/football/';

/**
 * Welcome note (fan's point of view), shown in the first-visit sheet, /seniors-coaches and /print.
 * Blank line = new paragraph. In the sheet the first paragraph is the heading and the last is the sign-off.
 */
export const WELCOME_NOTE = `Welcome to Eagles Football!

This fan-made program helps everyone in the stands put a name to a number. Thank you to the players, coaches and families who make Friday nights special. Let's go, Eagles! 🦅

— A proud Eagles football parent`;

/**
 * Season-over thank-you note, used instead of WELCOME_NOTE once the season is over (see seasonOver in
 * src/lib/playoffs.ts). Same format as WELCOME_NOTE. The year comes from the data.
 */
export const SEASON_THANKS_NOTE = (season: number) => `Thank you, Eagles.

The ${season} season is in the books. To every player who put in the work, in the weight room, at practice and under the lights: thank you. Seniors, you set the standard for the ones coming up behind you.

Coaches, families and fans, thank you for showing up all season. This program stays up as the record of what this team did.

— A proud Eagles football parent`;

/**
 * "Eagle-on-Eagle" alert sheet. Shows only when the next game's opponent mascot equals ours (see src/lib/mascot.ts).
 * Tweak the copy freely; keep it family-friendly.
 */
export const EAGLE_ALERT = {
  heading: '⚠️ Eagle-on-Eagle Violence Alert',
  lines: ['Only one flock flies home.', 'Feathers will fly.'],
  button: 'See the matchup',
  dismiss: 'Got it',
};

/** Small ad for the site builder, shown in the welcome sheet and the footer. Set enabled: false to remove both. */
export const PROMO = {
  enabled: true,
  heading: 'Need a website or custom software?',
  linkText: 'DFW Software Consulting',
  bodyAfterLink: ' built this site, and we can build yours too.',
  url: 'https://dfwsc.com/?utm_source=eagles-program&utm_medium=referral&utm_campaign=welcome',
  footerUrl: 'https://dfwsc.com/?utm_source=eagles-program&utm_medium=referral&utm_campaign=footer',
};

/** Jim Mora "Playoffs?!" clip (NFL channel on GIPHY), hotlinked on /schedule when the season has a playoff game. */
export const PLAYOFFS_GIF = {
  animated: 'https://media.giphy.com/media/aEG9ByjIfupJXakkac/200.webp',
  still: 'https://media.giphy.com/media/aEG9ByjIfupJXakkac/200_s.gif',
  width: 480,
  height: 480,
};

export interface PlayoffRound {
  name: string;
  /** Game-week window from the UIL calendar. */
  weekLabel: string;
  /** Venue when UIL has announced it, otherwise null (shown as TBA). */
  site: string | null;
}

/**
 * UIL football playoff rounds in order, keyed by season. Update every season (dates move each year).
 * 2026 sources, checked 2026-11-16:
 * - Playoff Dates (Week One Nov 12-14 ... Week Five Dec 10-12, State Championships Dec 16-19): https://www.uiltexas.org/football
 * - 4A Division I bracket (loads from MaxPreps, lists no round names): https://www.uiltexas.org/football/playoff-brackets/4AD1
 * - State Championship site, AT&T Stadium in Arlington: https://www.davecampbells.com/
 * Our DB confirms only "Bi-District" (Nov 12-14) and "Area" (Nov 19-21). Sites for rounds before the State
 * Championship are not announced (null = TBA).
 */
export const PLAYOFF_ROUNDS: Record<number, PlayoffRound[]> = {
  // Rounds 3-5 named from the bracket size: 6 playoff weeks and 4 UIL regions make 4A D1 a 64-team bracket (16 per region), so round 3 is the regional semifinal, round 4 the regional final (state quarterfinal) and round 5 the state semifinal.
  2026: [
    { name: 'Bi-District', weekLabel: 'Nov 12–14', site: null },
    { name: 'Area', weekLabel: 'Nov 19–21', site: null },
    { name: 'Regional Semifinal', weekLabel: 'Nov 26–28', site: null },
    { name: 'Regional Final (State Quarterfinal)', weekLabel: 'Dec 3–5', site: null },
    { name: 'State Semifinal', weekLabel: 'Dec 10–12', site: null },
    { name: 'State Championship', weekLabel: 'Dec 16–19', site: 'AT&T Stadium, Arlington' },
  ],
};

// Nicknames shown in quotes between first and last name (Darrick “DJ” Todd), keyed by
// MaxPreps career_id. Lives here, not in the DB, so it survives roster re-imports.
// To add one, copy the player's careerId from db/eagles.db (players.career_id) and add `'<id>': 'Nick'`.
export const PLAYER_NICKNAMES: Record<string, string> = { 'a59f8ctg39ai2': 'DJ' };

/** Receiver for the /fix-a-name/ form (repo DFW-Software-Consulting/hutch-forms). Accepts JSON and urlencoded POSTs. */
export const FORMS_ENDPOINT = 'https://forms.dfwsc.com/api/submissions';
