// The dashboard's "Nallur Festival Pause": pauses every active listing for the festival week,
// then turns back on only the listings it paused. Listings the host paused themselves stay
// paused. The pause is remembered through the `pausedForFestival` flag on each listing, so it
// is saved together with the host listings.

/** True while at least one listing is paused by the festival pause. */
export function isFestivalPauseOn(listings) {
  return listings.some((item) => item.pausedForFestival === true);
}

/** Pauses every active listing and marks it. Changes the list in place; returns how many were paused. */
export function startFestivalPause(listings) {
  let paused = 0;
  listings.forEach((item) => {
    if (item.status === "Active") {
      item.status = "Paused";
      item.pausedForFestival = true;
      paused += 1;
    }
  });
  return paused;
}

/** Turns back on the listings the pause paused. Changes the list in place; returns how many. */
export function endFestivalPause(listings) {
  let restored = 0;
  listings.forEach((item) => {
    if (item.pausedForFestival) {
      item.status = "Active";
      delete item.pausedForFestival;
      restored += 1;
    }
  });
  return restored;
}
