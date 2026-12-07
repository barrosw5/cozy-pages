/** The browser tab remembers that the loading screen has played, so a reload (for example, switching language) does not show it again. */
const INTRO_KEY = "cozypages-intro-played";
let introPlayed = false;

/**
 * Whether the loading screen has already played in this tab (it plays once).
 *
 * @returns `true` after `markIntroPlayed`, also after a reload of the page. Always `false` on the server.
 */
export function hasIntroPlayed(): boolean {
  if (introPlayed) return true;
  try {
    introPlayed = sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    // Storage may be blocked (or this is the server): then the screen plays once per page load.
  }
  return introPlayed;
}

/** Remembers, for this tab, that the loading screen has played. */
export function markIntroPlayed(): void {
  introPlayed = true;
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // See above.
  }
}
