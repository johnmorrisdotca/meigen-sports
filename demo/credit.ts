import type { OnThisDayRecord } from "../src/schema.ts";
import type { MeigenRecord } from "../src/types.ts";

function pad(n: number): string { return String(n).padStart(2, "0"); }
export function monthDayLocal(now: Date): string { return `${pad(now.getMonth() + 1)}-${pad(now.getDate())}`; }
export function credit(record: MeigenRecord) {
  const p = document.createElement("p"); p.className = "credit";
  const link = document.createElement("a"); link.href = record.source.url; link.target = "_blank"; link.rel = "noreferrer noopener"; link.textContent = record.source.title;
  p.append(`${record.speaker ?? record.date ?? ""} · `, link, ` · ${record.source.licence}`); return p;
}
export function factCredit(record: OnThisDayRecord) {
  const p = document.createElement("p"); p.className = "credit";
  const label = record.source.attribution || record.source.sourceId;
  if (record.source.url) {
    const link = document.createElement("a"); link.href = record.source.url; link.target = "_blank"; link.rel = "noreferrer noopener"; link.textContent = label;
    p.append(link, ` · ${record.source.licence}`);
  } else {
    p.textContent = `${label} · ${record.source.licence}`;
  }
  return p;
}
export function shuffle<T>(records: readonly T[]): T[] {
  const copy = records.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copy[i]!, b = copy[j]!;
    copy[i] = b; copy[j] = a;
  }
  return copy;
}
