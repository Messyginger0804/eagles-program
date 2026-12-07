// Pure helper: which welcome note and localStorage key to use. No file I/O.
import { SEASON_THANKS_NOTE, WELCOME_NOTE } from '../config.ts';

export const WELCOME_KEY = 'wh-welcome-dismissed-v1';
/** Own key so fans who dismissed the in-season sheet see the thank-you once. */
export const SEASON_OVER_WELCOME_KEY = 'wh-welcome-dismissed-season-over-v1';

export function welcomeNote(seasonOver: boolean, season: number): { note: string; storageKey: string } {
  return seasonOver
    ? { note: SEASON_THANKS_NOTE(season), storageKey: SEASON_OVER_WELCOME_KEY }
    : { note: WELCOME_NOTE, storageKey: WELCOME_KEY };
}
