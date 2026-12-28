// The calendar and its icon choices share one view. Other collections keep their filters when hidden.
const collections = [
  ["today", "todayHeading", ".today-panel, .icon-panel"],
  ["random", "pickRandom", ".random-panel"],
  ["showcase", "highlights", ".showcase-panel"],
  ["fav", "favHeading", ".fav-panel"],
  ["cat", "catalogue", ".cat-panel"],
  ["people", "favPerson", ".people-panel"],
  ["events", "layoutEvents", ".events-panel"],
] as const;

/** Draws the Browse tab's choices, shows one collection at a time, and opens the one an older address names. */
export function startCollections(word: (key: string) => string, addressed: URLSearchParams): void {
  const choices = document.querySelector<HTMLElement>("#browse-choices")!;
  function chooseCollection(key: string) {
    for (const [id, , selector] of collections) {
      for (const panel of document.querySelectorAll<HTMLElement>(selector)) panel.hidden = id !== key;
      choices.querySelector(`[data-collection="${id}"]`)?.setAttribute("aria-pressed", String(id === key));
    }
  }
  for (const [id, label, selector] of collections) {
    const button = document.createElement("button");
    button.className = "fam-chip";
    button.type = "button";
    button.dataset.collection = id;
    button.dataset.say = label;
    button.textContent = word(label);
    button.addEventListener("click", () => {
      chooseCollection(id);
      const panel = document.querySelector<HTMLElement>(selector)!;
      if (panel.getBoundingClientRect().bottom > window.innerHeight) {
        choices.scrollIntoView({ block: "start" });
      }
    });
    choices.append(button);
  }
  chooseCollection("today");
  if ((!location.hash || location.hash === "#browse") && ["person", "team", "tag", "award", "league", "country", "decade", "kindQuery", "honour", "from", "to", "day"].some((key) => addressed.has(key))) {
    document.getElementById("tab-browse")?.click();
    chooseCollection("fav");
  } else if (!location.hash && ["icon", "layout", "flags", "trophies", "gap", "fact", "play", "weekend", "jp"].some((key) => addressed.has(key))) {
    document.getElementById("tab-browse")?.click();
    // A link to a calendar setting should open with the card and its controls in view.
    if (choices.getBoundingClientRect().top > window.innerHeight / 3) {
      requestAnimationFrame(() => choices.scrollIntoView({ block: "start" }));
    }
  }
}
