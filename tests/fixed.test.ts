import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getEntry } from '../content/base';
import { ANSWER, CHECKS, COMPANY, PROBLEMS, getQuote } from '../content/fixed';
import { notYetWeighed, QUESTIONS } from '../content/questions';

const checks = PROBLEMS.flatMap(p => p.tracks.flatMap(t => CHECKS.map(c => ({ at: `${p.id}/${t.id}/${c.id}`, p, ...t.checks[c.id] }))));

test('every check has an answer, words and at least one source that exists', () => {
  for (const c of checks) {
    assert.ok(ANSWER[c.answer], c.at);
    assert.ok(c.text.length > 40, c.at);
    assert.ok(c.cites.length, c.at);
    for (const x of c.cites) if ('base' in x) assert.ok(getEntry(x.base), `${c.at}: no entry ${x.base}`);
  }
});

test('every quotation is a checked one from a source the same check cites', () => {
  for (const c of checks) for (const id of c.quotes ?? []) {
    const found = getQuote(id);
    assert.ok(found, `${c.at}: no quotation ${id}`);
    assert.ok(c.cites.some(x => 'base' in x && x.base === found.entry.slug), `${c.at}: ${id} is not from a cited source`);
  }
});

test('no source is newer than the page says it is', () => {
  for (const c of checks) for (const x of c.cites) if ('base' in x) assert.ok(getEntry(x.base)!.published <= c.p.asOf, `${c.at}: ${x.base}`);
});

test('every problem asks the same questions of both companies', () => {
  for (const p of PROBLEMS) assert.deepEqual(p.tracks.map(t => t.company).sort(), Object.keys(COMPANY).sort(), p.id);
});

test('nothing is live until a named person has approved it', () => {
  for (const p of PROBLEMS) {
    if (p.published) assert.ok(p.approvedBy, p.id);
    assert.equal(p.revisions.at(-1)?.version, p.version, p.id);
    assert.equal(p.revisions.at(-1)?.date, p.asOf, p.id);
  }
});

test('our words stay fair: no gendered pronouns, no verdict words, no quotation marks around unchecked words', () => {
  for (const p of PROBLEMS) {
    const ours = [p.question, p.plain, p.limits, ...p.tracks.flatMap(t => [t.line, t.settle, ...CHECKS.map(c => t.checks[c.id].text)])];
    for (const s of ours) {
      assert.doesNotMatch(s, /\b(he|she|his|her|hers|him)\b/i, s);
      assert.doesNotMatch(s, /\b(lied|broke its promise|failed to keep|cover-up|negligent)\b/i, s);
      for (const m of s.matchAll(/“([^”]+)”/g)) assert.ok(['employee-like', 'employee-level'].includes(m[1]), `unchecked quotation: ${m[1]}`);
    }
  }
});

test('an old answer says how much it has not weighed', () => {
  for (const q of QUESTIONS) assert.ok(notYetWeighed(q).entries >= notYetWeighed(q).evidence);
  assert.doesNotMatch(readFileSync('components/editions/EditionView.tsx', 'utf8'), /keep up to date/);
  assert.doesNotMatch(readFileSync('app/about/page.tsx', 'utf8'), /a person reads each one before it is published/);
});
