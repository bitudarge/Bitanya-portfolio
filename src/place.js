const KEY = "place";

/** Remembers where a click on a journal link leaves the page, for `arrival` and for the journal's way back. */
export function leave(e) {
  const link = e.target.closest('a[href^="/journal"]');
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const card = link.closest("[data-host]");
  const place = {
    y: window.scrollY,
    width: window.innerWidth,
    card: card?.id,
    from: card?.closest("section").querySelector("h2").textContent,
  };
  window.history.replaceState({ place }, "");
  if (card) sessionStorage.setItem(KEY, JSON.stringify(place));
  else sessionStorage.removeItem(KEY);
}

/** The card a reader left the portfolio from, if they came from one. */
export function lastPlace() {
  return JSON.parse(sessionStorage.getItem(KEY));
}

/** Where the portfolio should open: `y` when the page still has the layout it was left in, otherwise `el`. */
export function arrival() {
  const hash = window.location.hash.slice(1);
  const [visit] = performance.getEntriesByType("navigation");
  const last = lastPlace();
  const place = visit?.type === "back_forward" ? window.history.state?.place : last?.card === hash ? last : null;
  return {
    y: place?.width === window.innerWidth ? place.y : null,
    el: document.getElementById(place?.card ?? hash),
  };
}

export const storyId = (href) => `story-${href.split("/").pop()}`;
