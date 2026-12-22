import process from "node:process";
import type { OnThisDayRecord } from "../src/schema.ts";
import { tagIdsOf } from "../src/sports-tag-ids.ts";
import { TAGS } from "../src/sports-tags.ts";

const chunks: Buffer[] = [];
for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
const records = JSON.parse(Buffer.concat(chunks).toString("utf8")) as OnThisDayRecord[];
process.stdout.write(JSON.stringify({
  ids: TAGS.map((tag) => tag.id),
  assignments: records.map(tagIdsOf),
}));
