/**
 * The check before publishing (added Dec 29 2026, after a day when a new finding was only skimmed and an unproven
 * allegation went live unread by a person). `finish` runs it first. It does two things:
 *
 *  - HELD: an unproven allegation is moved out of the run's entries/ into held/, and the rest of the run publishes. Only a
 *    person releases it (`rt.sh release RUN ID`), never the unattended run.
 *  - FIX: `finish` stops until the run has dealt with it. A change worth knowing (decision, evidence, correction,
 *    commitment; importance 2 or more) that was written from the description only must be read in full, or say in
 *    `fullTextTried` why it couldn't be. A decision in a story that already has an earlier one must be marked `repeat`,
 *    or say in `newBecause` what is new.
 *
 *   npx tsx scripts/radar/gate.ts RUN_DIR RUN
 *   npx tsx scripts/radar/gate.ts --release RUN_DIR ID
 *
 * What it can't check: whether a summary is fair, and an allegation nobody marked that isn't on a social site.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type GateEntry = {
  id: string; slug: string; url?: string; title?: string; summary?: string; access?: string; importance?: number; story?: string;
  change?: { kind?: string; note?: string };
  /** Set by the reading agent: who alleges what, when nobody official has established it. */
  allegation?: string;
  /** Set by `release`, on a person's word. */
  approved?: boolean;
  /** Why the full source couldn't be read. */
  fullTextTried?: string;
  /** What a second decision in a story adds. */
  newBecause?: string;
};
export type Earlier = { slug: string; story?: string; change?: { kind?: string } };

const CHANGES = ['decision', 'evidence', 'correction', 'commitment'];
const SOCIAL = /^https?:\/\/([a-z0-9-]+\.)*(twitter\.com|x\.com|reddit\.com|news\.ycombinator\.com|bsky\.app)\//i;
const ACCUSES = /\b(alleg\w*|accus\w*)/i;

export function gate(e: GateEntry, earlier: Earlier[]): { hold?: string; fix: string[] } {
  if (!e.approved) {
    if (e.allegation) return { hold: `unproven allegation: ${e.allegation}`, fix: [] };
    if (SOCIAL.test(e.url ?? '') && ACCUSES.test([e.title, e.summary, e.change?.note].join(' '))) return { hold: 'an accusation made on a social site', fix: [] };
  }
  const fix: string[] = [];
  const kind = e.change?.kind ?? '';
  if (CHANGES.includes(kind) && e.access === 'excerpt' && (e.importance ?? 1) >= 2 && !e.fullTextTried?.trim())
    fix.push(`a ${kind} written from the description only: read the source in full, or set "fullTextTried" to why it can't be read`);
  if (kind === 'decision' && e.story && !e.newBecause?.trim()) {
    const before = earlier.find(x => x.story === e.story && x.change?.kind === 'decision' && x.slug !== e.slug);
    if (before) fix.push(`the story "${e.story}" already has a decision (${before.slug}): set change.kind to "repeat", or "newBecause" to what is new`);
  }
  return { fix };
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--release') {
    const [, dir, id] = args;
    const held = join(dir, 'held', `${id}.json`);
    if (!existsSync(held)) { console.log(`Nothing held with the id ${id} in ${dir}.`); process.exit(1); }
    writeFileSync(held, JSON.stringify({ ...JSON.parse(readFileSync(held, 'utf8')), approved: true }, null, 2) + '\n');
    renameSync(held, join(dir, 'entries', `${id}.json`));
    console.log(`Released ${id}. Run finish for this run to publish it.`);
    return;
  }
  const [dir, run] = args;
  const entries = join(dir, 'entries');
  if (!existsSync(entries)) return;
  const { ENTRIES } = await import('../../content/base/index');
  const earlier = ENTRIES.filter(e => e.run !== run);
  let fixes = 0;
  for (const file of readdirSync(entries).filter(f => f.endsWith('.json'))) {
    let e: GateEntry;
    try { e = JSON.parse(readFileSync(join(entries, file), 'utf8')) as GateEntry; } catch { continue; } // lint and compose report it
    const { hold, fix } = gate(e, earlier);
    if (hold) {
      mkdirSync(join(dir, 'held'), { recursive: true });
      renameSync(join(entries, file), join(dir, 'held', file));
      console.log(`HELD: ${e.id} ${e.slug}: ${hold}`);
    }
    for (const why of fix) { console.log(`FIX: ${e.id} ${e.slug}: ${why}`); fixes++; }
  }
  // Still waiting from an earlier attempt at this run: say so every time, so it reaches the report.
  const waiting = existsSync(join(dir, 'held')) ? readdirSync(join(dir, 'held')).length : 0;
  if (waiting) console.log(`${waiting} held for a person in ${join(dir, 'held')}`);
  if (fixes) process.exit(1);
}

if (process.argv[1]?.endsWith('gate.ts')) main();
