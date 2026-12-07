# MaxPreps: where the site's data comes from

Roster, schedule, scores and season stats come from MaxPreps. Look here when doing the weekly data update or auditing the site for accuracy.

## URLs
- Team home: https://www.maxpreps.com/tx/dallas/wilmer-hutchins-eagles/football/ (`MAXPREPS_TEAM_URL` in `src/config.ts`)
- Schedule and results: `<team home>schedule/`
- Roster: `<team home>roster/`
- Stats: `<team home>stats/`
- Full per-player stats (print view): https://www.maxpreps.com/print/team_stats.aspx?admin=0&bygame=0&league=0&print=1&schoolid=480a3ca5-78ac-408c-94dd-a1f69c30b37f&ssid=2286cd80-c46d-4739-8dd1-92a67ca8daa7
  - `schoolid` is the school. `ssid` is the 2026 season (MaxPreps calls it "26-27"). For a new season, take the print link from the stats page to get the new `ssid`.
- Per-game player stats: each athlete's stats page, `https://www.maxpreps.com/local/player/stats.aspx?athleteid=<players.athlete_id>&ssid=<season ssid>` (redirects to `/athletes/<slug>/football/stats/`). One fetch per player who has season stats.
- Opponent season stats: the same print view with the opponent's `schoolid` (take it from the `sharedStatsLinks` Print link in `__NEXT_DATA__` of `<opponent_maxpreps_url>stats/`; `ssid` is the same season id as ours): `https://www.maxpreps.com/print/team_stats.aspx?admin=0&bygame=0&league=0&print=1&schoolid=<opponent schoolid>&ssid=<ssid>`. Same 11 tables as ours. An opponent whose coach has not entered stats returns the page with no tables, an empty `playerStatLeadersData.leaders` and athlete pages with `careerGameLogs: null`; leave `seasonStats` null for them. (Lindale schoolid 473ca6df-fe5f-4ad7-b3e9-34e5b6faa3c1; still no stats posted as of 2026-12-07.)
- Kickoff times: a scheduled contest's `date` in the schedule page's `contests` carries the time (`2026-11-20T19:00:00`, local). Played contests show a bare date there, so use each game page's `ld+json` `startDate` (UTC, convert to America/Chicago). Both agree (checked 2026-11-17).
- Opponent results: each opponent's `<opponent_maxpreps_url>schedule/` (the `contests` arrays in `__NEXT_DATA__`).

## Fetching
- `curl -sL -A 'Mozilla/5.0' <url>` works; no browser needed.
- Pages embed their data as JSON in `<script id="__NEXT_DATA__">`. The stats page only embeds the top leader per stat there, so use the print view for full tables (11 HTML tables, one per category).
- Team, schedule and roster pages: parse `__NEXT_DATA__`. A game page (each game's `maxprepsUrl`) embeds Next.js flight data, but only team quarter scores and header info: no player stats. `/box-score/`, `/boxscore/` and the legacy `boxscore.aspx` are 404.
- Per-game player stats are in the athlete stats page's flight payload (`self.__next_f.push`), key `"careerGameLogs"`. Each entry has a `contestUrl` whose `?c=` matches `games.contest_id`. Key on that, not the date (playoff dates can be TBA). Per-game GP isn't available.
- The print view with `bygame=1` returns the same season tables as `bygame=0`. It is not a per-game source.
- MaxPreps has per-player passing and rushing numbers for only one 2026 game, the 2026-11-20 Lindale playoff game (first seen 2026-12-07). Every earlier game has none: those rows were all zeros, though the team total shows 956 passing yards, so earlier game box scores have no QB or rusher lines. Season passing/rushing rows are therefore Lindale-game-only (GP 1).
- MaxPreps does not publish scoring plays, takeaways, scrimmages or byes, so those can't be checked against it. A playoff game can show "Date is TBA" (contest dated 1900-01-01) until its date is set.

## How our data lines up
- The 11 stat categories match MaxPreps one to one: passing, rushing, receiving, allPurpose, totalYards, tackles, sacks, defensive, points, patsFieldGoals, touchdowns. Same columns. A blank on MaxPreps is null in the DB.
- Match rows on jersey number plus name.
- Games played (GP) is MaxPreps' per-player GP. It can trail the team record when a game has no stats entered (2026-11-16: record 9-2, 10 games with stats; 2026-11-17: Eastern Hills stats posted, 11 of 11).
- MaxPreps team-total rows have quirks (e.g. tackles TFL total 100.0; points-category TDs 4 vs 11 rushing TDs). We store player rows only, so ignore team totals.
- MaxPreps can lag behind our scoring plays; `check:stats` warns on TD mismatches.

## Other sources (checked 2026-11-17)
- **SI High School (ScoreBook Live), secondary source:** https://www.si.com/high-school/stats/texas/football/teams/263968-wilmerhutchins-eagles/games
  - Has every game: schedule, final scores, home/away and playoff round labels. Spot-checked scores match MaxPreps. No quarter scores, scoring plays or player stats.
  - Fetch with `curl -sL -A 'Mozilla/5.0'`. Game data is in `ld+json` SportsEvent blocks plus an embedded GraphQL payload. The `startDate` time offsets look wrong, so use only the date. robots.txt allows crawling.
  - An unscheduled game shows a 23:59 placeholder with blank time and venue. Lindale game page: https://www.si.com/high-school/stats/texas/football/games/6969646-wilmerhutchins-vs-lindale
- **Playoff dates, kickoff times and venues** (MaxPreps and SI often lag on these):
  - Dave Campbell's weekly playoff "game times and locations" articles, e.g. https://www.davecampbells.com/articles/2026/11/07/txhsfb-playoffs-game-times-and-locations (gives the weekday and time, not the date). Its team page is empty for 2026 and previews are paywalled.
  - The opponent's local paper. For Lindale that's the Tyler Morning Telegraph (tylerpaper.com), whose recaps give the next game's date, time and venue, e.g. https://tylerpaper.com/2026/11/14/lindale-takes-down-kaufman-in-home-playoff-game-52-22/. KLTV (kltv.com) also covers the Tyler area.
  - NBC DFW playoff schedule pages, e.g. https://www.nbcdfw.com/news/sports/hs-sports/2026-class-4a-texas-high-school-football-bi-district-playoff-schedule/4103102/
- **Score cross-check:** High School Football America's playoff score lists, e.g. https://highschoolfootballamerica.com/final-scores-from-the-opening-round-of-the-2026-uil-texas-high-school-football-playoffs/ (a plain list, easy to parse).
- **NFHS Network:** https://www.nfhsnetwork.com/schools/8f3f8aeaf7. Event pages (`/events/dallas-independent-school-district-dallas-tx/gam...`) are the game replay links (subscription needed). Some event pages return 403 to curl/WebFetch, so verify those by hand before adding. MaxPreps links NFHS pages for some games.
- **Nothing useful:** UIL brackets (link back to MaxPreps), lonestarfootball.net, Dallas ISD athletics, ScoreStream (JS only), Rank One, Hudl (404), Dallas Morning News / SportsDay (old archives only), GameChanger (no public team page), FOX 4, WFAA, CBS Texas, KETK, GoFan and Lindale ISD (nothing for 2026 found).
- **Tyler Morning Telegraph recaps (2026-12-07):** finding an article: its sitemap by day, `https://tylerpaper.com/sitemap.xml?yyyy=2026&mm=11&dd=21`, lists that day's article URLs (the site search does not work with curl). The Lindale-WH recap https://tylerpaper.com/2026/11/21/lindale-crushes-wilmer-hutchins-sets-up-rematch-with-henderson/ has venue, scoring narrative with clock times, and some player lines (these differ from MaxPreps' stats, see the audit log).
- No source has Wilmer-Hutchins scoring plays, game recaps, scrimmages or byes, so keep hand-entering them.

## Audit log
- 2026-11-16: everything comparable matched MaxPreps.
  - Player season stats: 11/11 categories, every row and column.
  - Roster: 35/35 players (name, number, positions, grade, height/weight); 2 staff.
  - Games: 11/11 on date, opponent, both scores, home/away and district flag. Quarter scores: 4/4 games where MaxPreps has them.
  - Team: 9-2 overall, 7-1 district; district name, colors and coaches.
  - Lindale Area-round game confirmed: Fri 2026-11-20, 7:00 p.m., City Bank Stadium, Forney (Tyler Morning Telegraph 2026-11-14 and Dave Campbell's playoff game times). Matches ours. MaxPreps still said TBA and SI showed a placeholder date.
  - Gap: opponents' `maxprepsTeamUrl` was null for all 11 played opponents. Filled in from the MaxPreps schedule page by PR #11 (2026-11-16).
- 2026-11-16: opponent results and replay links (PR #12).
  - All 12 opponents' 2026 records and results imported from their MaxPreps schedules. Each opponent's result against Wilmer-Hutchins matches our game row.
  - NFHS replay links verified and added for 4 games (Dunbar, Roosevelt, Conrad, North Dallas). Lincoln, Spruce, Carter and Pinkston NFHS pages returned 403 and weren't added. No written recaps found.
- 2026-11-16: game-by-game player stats (PR #13).
  - 10 of 11 played games, from athlete game logs. Per-game values sum to the season totals (546 checks, 0 mismatches). Eastern Hills has no per-game stats on MaxPreps.
- 2026-11-17: fresh pull ahead of the Lindale game (data/refresh-2026-11-17).
  - Re-fetched team schedule, roster, print stats, all 35 athlete game logs, 12 opponent schedules, Lindale roster, SI game list and Lindale page.
  - Changed: Eastern Hills (2026-11-13) per-game stats now posted (tackles 9 rows, sacks 2, defensive 4; no offense lines). Season stats updated to 11 GP (93 cell changes across 115 rows, e.g. Smith #5 68 tackles, Adams #11 97); `gamesPlayed` 10 to 11. Lindale game `maxprepsUrl` now carries the real date (11-20-2026) instead of 1-1-1900.
  - Unchanged: roster (35/35), all 11 final scores (MaxPreps and SI both match), 12 opponents' results and Lindale roster (38/38). Lindale 11-0 with no new results since Kaufman 52-22 on 2026-11-13.
  - Lindale date/time: MaxPreps and SI now list Fri 2026-11-20, 7:00 p.m. (MaxPreps: neutral playoff game, no venue). Venue (City Bank Stadium, Forney) still comes from the Tyler Morning Telegraph and Dave Campbell's.
  - Per-game values still sum to season totals (check:stats: 0 errors, no season-vs-games warnings).
  - Gaps: per-player passing and rushing still all zeros; Eastern Hills has no offense per-game lines; scoring plays, takeaways and some quarter scores still hand-entered; the schema has no opponent season stats, so Lindale's leaders weren't added.
- 2026-11-17: kickoff times and Lindale stats (same branch).
  - Kickoff times filled for all 12 games from the game pages' `startDate` (11 at 7:30 p.m., Turner 7:00 p.m., Lindale 7:00 p.m.). MaxPreps schedule and game page agree.
  - Lindale season stats: MaxPreps has none posted (print view empty, no athlete game logs; SI has no Lindale stats page). 0 rows imported. The schema and the matchup leaders table are ready; re-run the opponent print view and import `opponents/lindale.json` `seasonStats` when stats appear.
- 2026-12-07: end-of-season wrap-up (season-wrap-2026).
  - Season over: Area round, Fri 2026-11-20, lost to Lindale 71-14 (MaxPreps schedule/game page https://www.maxpreps.com/tx/football/game/lindale-vs-wilmer-hutchins-dallas/11-20-2026/?c=71886efc-0cdd-494e-85d9-79de52b58be0; SI list agrees: WH 14, Lindale 71; Tyler Morning Telegraph recap agrees and says WH 9-3). Final record 9-3 (MaxPreps team home standings 9-3, district 7-1, 451 PF / 261 PA; sum of our 12 game rows matches 451/261). No later game exists.
  - Pulled: team schedule, home, roster, stats pages, print season stats, all 35 athlete game logs, 12 opponent schedules, Lindale roster/stats/print view, game page, NFHS event page, SI list, Tyler Morning Telegraph recap and sitemap.
  - Changed: Lindale game now final (14-71, L, record after 9-3); per-game stats for it from athlete logs (tackles 12 rows, receiving 4, rushing 3, passing 1 [D. Todd 15/30, 192 yds, 2 TD, 1 int], all-purpose 6, total yards 6, touchdowns 2, points 1, PAT/FG 1); NFHS replay link added (event page title confirms WH vs Lindale 11/20/2026); team record 9-3, `nextGameId` null; season stats re-imported from the print view (12 GP; rows MaxPreps lists went from 7-18 to 18-23 per category); `gamesPlayed` 12. Opponent results: Kimball lost Area to Henderson 21-49 (now 9-3), Lincoln lost Area to Paris 26-41 (now 9-3), Lindale 14-0 (beat WH 71-14, Henderson 70-28 on 11-27, Pine Tree 35-7 on 12-04; Springtown 12-11 state semifinal listed as scheduled).
  - Unchanged: roster 35/35 (every field), the 11 earlier games' scores and per-game stats (re-derived from the logs, 0 differences), other 9 opponents' results and records.
  - Source disagreements: (1) venue: MaxPreps' game page calls the game a home playoff game with Wilmer-Hutchins High School as location; the Tyler Morning Telegraph (photo captions and text) says City Bank Stadium, Forney. Kept City Bank Stadium, neutral (existing row, doc's venue source). (2) Player lines: the Telegraph says D. Todd threw for 223 yards, K. Metcalf had 8 catches for 135 yards and G. Warren 8 for 72; MaxPreps has Todd 192 passing yards (15/30), Metcalf 8 for 113 and Warren 5 for 70. It also says WH rushed for 33 yards; MaxPreps rushing rows sum to 40 (3 + 16 + 21), possibly net of sacks. Kept MaxPreps (primary), not reconciled.
  - Lindale stats recheck: print view still has 0 tables, stats leaders empty, so `seasonStats` stays null.
  - Lindale roster: the MaxPreps roster page now lists 65 players, with heights/weights blank for players who had them on 2026-11-17 and a changed #22 (Dwight King now Isaac King) and #50 (Dolan Cawthon now Josh Alcorn). The page looks regenerated and is less complete, so the stored 38-player roster was left as is.
  - Gaps: no quarter scores (MaxPreps periods all empty; the Telegraph gives halftime 54-7 only); scoring plays not entered (the Telegraph narrative has clock times and some score-after values but not every PAT/2-pt result, so scoreAfter would be inferred); takeaways; earlier-game passing/rushing; 9 roster players with no season stats; Lindale opponent stats; Eastern Hills still has no offense lines.
