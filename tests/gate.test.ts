import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gate, type GateEntry } from '../scripts/radar/gate';

const entry = (over: Partial<GateEntry> = {}): GateEntry => ({ id: 'a', slug: 'a', url: 'https://example.org/a', access: 'full', importance: 2, change: { kind: 'argument' }, ...over });

test('an unproven allegation is held until a person releases it', () => {
  assert.ok(gate(entry({ allegation: 'a post says a company takes work' }), []).hold);
  assert.ok(gate(entry({ url: 'https://twitter.com/x/status/1', summary: 'A post alleges theft.' }), []).hold);
  assert.equal(gate(entry({ allegation: 'x', approved: true }), []).hold, undefined);
  assert.equal(gate(entry({ summary: 'A court filing alleges fraud.' }), []).hold, undefined, 'reported charges on a news site publish');
});

test('a change worth knowing that was only skimmed must be read, or say why it could not be', () => {
  const skimmed = entry({ access: 'excerpt', change: { kind: 'evidence' } });
  assert.equal(gate(skimmed, []).fix.length, 1);
  assert.equal(gate({ ...skimmed, fullTextTried: 'paywall' }, []).fix.length, 0);
  assert.equal(gate({ ...skimmed, importance: 1 }, []).fix.length, 0);
  assert.equal(gate(entry({ access: 'excerpt' }), []).fix.length, 0);
});

test('a second decision in a story is a repeat unless it says what is new', () => {
  const earlier = [{ slug: 'b', story: 's', change: { kind: 'decision' } }];
  const second = entry({ story: 's', change: { kind: 'decision' } });
  assert.equal(gate(second, earlier).fix.length, 1);
  assert.equal(gate({ ...second, newBecause: 'a second charge' }, earlier).fix.length, 0);
  assert.equal(gate({ ...second, change: { kind: 'repeat' } }, earlier).fix.length, 0);
  assert.equal(gate(second, []).fix.length, 0);
});
