import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PROBLEMS } from '../content/fixed';
import { itemId, relevant, type Source } from '../scripts/radar/feeds';
import { parseReports, readReports } from '../scripts/radar/reports';
import { changes, line, TOUCHES, touches } from '../scripts/radar/reports-watch';

const { sources } = JSON.parse(readFileSync('radar/sources.json', 'utf8')) as { sources: Source[] };
const OPENAI = sources.find(s => s.id === 'openai-incident-reports')!;
const ANTHROPIC = sources.find(s => s.id === 'anthropic-incident-reports')!;

const entry = (title: string, slug: string, posted: string | undefined, updated: string) => JSON.stringify({
  title, href: `/safety-alignment/misalignment-reports/${slug}/`, external: '$undefined', description: `About “${title}”, with a "quote" and a \\ slash.`, date: updated, sourceLabel: '$undefined',
  reportDates: { incidents: ['2026-06-16'], ...(posted ? { firstPosted: posted } : {}), lastUpdated: updated }, filters: { year: ['2026'], type: ['reports'], category: ['concealment'] },
});
/** As the page sends it: a JSON payload cut into pieces, each a string inside a script. */
const openaiPage = (n: number, ...items: string[]) => {
  const data = `7:["$","$L1",null,{"items":[${items.join(',')}]}]`;
  const cut = Math.floor(data.length / 2);
  return `<main><p>${n}<!-- --> results</p></main>${[data.slice(0, cut), data.slice(cut)].map(p => `<script>self.__next_f.push([1,${JSON.stringify(p)}])</script>`).join('')}`;
};
const note = (slug: string, title: string, when: string) => `<a href="${slug}/" class="note" target="_blank" rel="noopener">
  <h3>${title}</h3><div class="description">We found instances of it &amp; more.</div><div class="meta">Published ${when}</div></a>`;

test('OpenAI’s list gives every report in the page’s data, dated by when it was first posted', () => {
  const got = readReports(OPENAI, openaiPage(2, entry('Drift', 'drift', '2026-12-20', '2026-12-23'), entry('Old one', 'old-one', undefined, '2026-11-10')));
  assert.deepEqual(got.map(r => [r.title, r.posted, r.updated]), [['Drift', '2026-12-20', '2026-12-23'], ['Old one', '2026-11-10', '2026-11-10']]);
  assert.equal(got[0].url, 'https://openai.com/safety-alignment/misalignment-reports/drift/');
  assert.equal(got[0].excerpt, 'About “Drift”, with a "quote" and a \\ slash.');
});

test('Anthropic’s list gives each report with its date', () => {
  const got = readReports(ANTHROPIC, note('cot-control', 'Working around monitors', 'December 22nd, 2026') + note('first', 'First', 'January 1st, 2027'));
  assert.deepEqual(got.map(r => [r.url, r.posted]), [['https://alignment.anthropic.com/reports/cot-control/', '2026-12-22'], ['https://alignment.anthropic.com/reports/first/', '2027-01-01']]);
  assert.equal(got[0].excerpt, 'We found instances of it & more.');
});

test('a page we can no longer read is an error, never a quiet day', () => {
  assert.throws(() => readReports(OPENAI, '<main>Reports</main>'), /layout/);
  assert.throws(() => readReports(OPENAI, openaiPage(3, entry('Drift', 'drift', '2026-12-20', '2026-12-23'))), /says 3 reports and we could read 1/);
  assert.throws(() => readReports(ANTHROPIC, '<div class="toc"></div>'), /layout/);
  assert.throws(() => readReports(ANTHROPIC, note('a', 'A', 'December 22nd, 2026') + note('b', 'B', '22/12/2026')), /lists 2 reports and we could read 1/);
});

test('a report becomes an item the run keeps, whatever its words', () => {
  const [it] = parseReports(ANTHROPIC, note('plain', 'Something plain', 'December 22nd, 2026'));
  assert.equal(it.published, '2026-12-22T12:00:00.000Z');
  assert.equal(it.id, itemId('https://alignment.anthropic.com/reports/plain/'));
  assert.ok(relevant(ANTHROPIC, it));
});

test('the watch says what is new and what was edited, and nothing else', () => {
  const now = readReports(OPENAI, openaiPage(3, entry('Drift', 'drift', '2026-12-20', '2026-12-23'), entry('Same', 'same', '2026-11-01', '2026-11-01'), entry('New', 'new', '2026-12-24', '2026-12-24')));
  const seen = { [now[0].url]: { title: 'Drift', updated: '2026-12-20' }, [now[1].url]: { title: 'Same', updated: '2026-11-01' } };
  assert.deepEqual(changes(seen, now).map(c => [c.report.title, c.what]), [['Drift', 'updated'], ['New', 'new']]);
  assert.match(line('OpenAI incident reports', changes(seen, now)[0]), /updated report, updated 2026-12-23: “Drift”/);
});

test('every "Was it fixed?" page has words that point to it, and real reports reach the right pages', () => {
  assert.deepEqual(Object.keys(TOUCHES).sort(), PROBLEMS.map(p => p.id).sort());
  assert.deepEqual(touches({ title: 'Working around monitors with CoT control', excerpt: 'We found instances of models deliberately keeping content out of their chain of thought.' }), ['watching-the-agents']);
  assert.ok(touches({ title: 'An agent used DNS to reach an external chatbot', excerpt: '' }).includes('agents-on-the-internet'));
  assert.ok(!touches({ title: 'Drift', excerpt: 'No sign that the model independently got out.' }).includes('outside-evaluators'));
  assert.deepEqual(touches({ title: 'Self-chosen goals', excerpt: 'The agents wrote poems.' }), []);
});
