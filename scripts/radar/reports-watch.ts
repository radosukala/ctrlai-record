/**
 * Compares the companies' lists of incident reports with what they held at the last run, and says what is new or changed
 * and which "Was it fixed?" page it may touch, so a person can look. It changes no page and publishes nothing.
 *
 *   npx tsx scripts/radar/reports-watch.ts [--out FILE.md]
 *
 * Why it exists beside the ordinary reading of the same lists: a company can edit a report it has already posted (OpenAI's
 * edit of December 23 2026 changed what we knew about EIM-1), and an edited page is not a new item. What it has seen is
 * kept in the private archive (reports/watch.json). The first run for a source records its list and says nothing. Prints
 * `INCIDENT REPORT: …` lines, which the run copies into its report. A second run on the same day repeats them.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { PROBLEMS } from '../../content/fixed';
import { UA, type Source } from './feeds';
import { readReports, type Report } from './reports';

/** Words that make a report worth checking against a page. Wide on purpose: a person decides, and a miss costs more. */
export const TOUCHES: Record<string, RegExp> = {
  'agents-on-the-internet': /internet|network|\bweb\b|website|\bDNS\b|external|third.part|sandbox|contain(ment|ed)|breakout|exfiltrat|browser|\bpublic\b/i,
  'watching-the-agents': /monitor|oversight|conceal|hid(e|ing|den)\b|evad|evasion|chain of thought|\bCoT\b|alert|safeguard|security|safety (case|measure)|deceptive|deception|disabl|bypass/i,
  'outside-evaluators': /evaluator|auditor|\bindependent\b|\bMETR\b|Apollo|Redwood|Goodfire|Transluce|AISI|redact/i,
};
export const touches = (r: Pick<Report, 'title' | 'excerpt'>) => PROBLEMS.filter(p => TOUCHES[p.id]?.test(`${r.title} ${r.excerpt}`)).map(p => p.id);

export type Seen = Record<string, { title: string; updated: string }>;
const stamp = (r: Report) => r.updated ?? r.posted;

/** Reports not seen before, and reports whose date of last update or title has changed. */
export type Change = { report: Report; what: 'new' | 'updated' };
export function changes(seen: Seen, now: Report[]): Change[] {
  return now.flatMap((report): Change[] => {
    const was = seen[report.url];
    if (!was) return [{ report, what: 'new' }];
    return was.updated !== stamp(report) || was.title !== report.title ? [{ report, what: 'updated' }] : [];
  });
}

export function line(name: string, { report: r, what }: Change): string {
  const pages = touches(r).map(id => { const p = PROBLEMS.find(x => x.id === id)!; return `/fixed/${id} (as of ${p.asOf})`; });
  return `${name}, ${what} report, ${what === 'new' ? 'posted' : 'updated'} ${what === 'new' ? r.posted : stamp(r)}: “${r.title}”. ${pages.length ? `May touch ${pages.join(' and ')}.` : 'No match with a page; read it anyway.'} ${r.url}`;
}

async function main() {
  // Loaded here, not at the top, so a test can use the functions above without the private archive being there.
  const { ARCHIVE_DIR } = await import('./paths');
  const STATE = join(ARCHIVE_DIR, 'reports', 'watch.json');
  const out = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : undefined;
  const state: Record<string, { checked: string; seen: Seen }> = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {};
  const { sources } = JSON.parse(readFileSync('radar/sources.json', 'utf8')) as { sources: Source[] };
  // What an earlier try at the same run already found: said again, because that try may have stopped before its report.
  const lines = out && existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(l => l.startsWith('- ')).map(l => l.slice(2)) : [];
  for (const src of sources.filter(s => s.kind === 'reports')) {
    try {
      const res = await fetch(src.url, { headers: { 'user-agent': UA, accept: '*/*' }, signal: AbortSignal.timeout(30_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const now = readReports(src, await res.text());
      const was = state[src.id];
      const found = was ? changes(was.seen, now) : [];
      for (const c of found) { const l = line(src.name, c); if (!lines.includes(l)) lines.push(l); }
      // A report that leaves the list stays in `seen`: if it comes back it is not news.
      state[src.id] = { checked: new Date().toISOString().slice(0, 10), seen: { ...was?.seen, ...Object.fromEntries(now.map(r => [r.url, { title: r.title, updated: stamp(r) }])) } };
      console.log(was ? `${src.name}: ${now.length} listed, ${found.length} new or updated.` : `${src.name}: ${now.length} reports recorded; you will hear about the next one.`);
    } catch (e) {
      console.log(`WARNING: ${src.name} could not be read (${(e as Error).message}); the "Was it fixed?" pages may be missing something. It is tried again tomorrow.`);
    }
  }
  for (const l of lines) console.log(`INCIDENT REPORT: ${l}`);
  if (out && lines.length) writeFileSync(out, `# New and updated incident reports\n\n${lines.map(l => `- ${l}`).join('\n')}\n`);
  mkdirSync(dirname(STATE), { recursive: true });
  writeFileSync(STATE, `${JSON.stringify(state, null, 1)}\n`);
}

if (process.argv[1]?.endsWith('reports-watch.ts')) main().catch(e => { console.log(`WARNING: the incident report watch failed (${e.message})`); });
