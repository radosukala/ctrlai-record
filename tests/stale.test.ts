import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getEntry } from '../content/base';
import { BRIEFS } from '../content/decisions';
import { notYetWeighed, QUESTIONS } from '../content/questions';

test('an old answer says how much it has not weighed', () => {
  for (const q of QUESTIONS) assert.ok(notYetWeighed(q).entries >= notYetWeighed(q).evidence);
  assert.doesNotMatch(readFileSync('components/editions/EditionView.tsx', 'utf8'), /keep up to date/);
});

test('what happened since a brief was written is newer than the brief, and sourced', () => {
  for (const b of BRIEFS) {
    if (!b.since) continue;
    assert.ok(b.since.date > b.asOf, b.id);
    assert.ok(b.since.cites.length, b.id);
    for (const c of b.since.cites) if ('base' in c) assert.ok(getEntry(c.base), `${b.id}: ${c.base}`);
  }
});

test('the About page does not claim a person reads every entry', () => {
  assert.doesNotMatch(readFileSync('app/about/page.tsx', 'utf8'), /a person reads each one before it is published/);
});
