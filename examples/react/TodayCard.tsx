import { calendarDayInZone, calendarIcon, displayMarkup, renderRun, today } from "@johnmorrisdotca/meigen-sports";
import offline from "@johnmorrisdotca/meigen-sports/offline";

export function TodayCard({ now = "2026-10-20T15:00:00Z", timeZone = "America/Toronto" }: { now?: string; timeZone?: string }) {
  const calendarDay = calendarDayInZone(timeZone, now);
  const [month, day] = calendarDay.split("-").map(Number);
  const year = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric" }).format(new Date(now)).padStart(4, "0");
  const facts = renderRun(today(offline, timeZone, now).slice(0, 3), { seed: "card", locale: "en", asOf: `${year}-${calendarDay}` });
  const html = displayMarkup({ layout: "calendar", icon: calendarIcon({ theme: "pins", month, day, year: Number(year) }), items: facts.map((fact) => ({ text: fact.text })) });
  // displayMarkup escapes every fact's text, so its string is safe to set as HTML.
  // biome-ignore lint/security/noDangerouslySetInnerHtml: displayMarkup escapes the record text.
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
