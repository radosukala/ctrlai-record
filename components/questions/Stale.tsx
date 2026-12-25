import Link from 'next/link';
import '@/components/questions/questions.css';
import { getEntry } from '@/content/base';
import type { DecisionBrief } from '@/content/decisions/types';
import { notYetWeighed } from '@/content/questions';
import type { Question } from '@/content/questions/types';
import { longDate, shortDate } from '@/lib/site';

/** How far behind the record an answer is. Counted from the Base at build time, so it grows until the answer is revised. */
export function NotYetWeighed({ q }: { q: Question }) {
  const n = notYetWeighed(q);
  if (!n.entries) return null;
  return (
    <p className="q-stale">
      <b>Not yet weighed:</b> {n.entries} {n.entries === 1 ? 'entry' : 'entries'} on this question since {longDate(q.asOf)}{n.evidence ? `, ${n.evidence} of them filed as new evidence` : ''}.
    </p>
  );
}

/** What happened after a brief was written, until the brief itself is revised. */
export function SinceThen({ b }: { b: DecisionBrief }) {
  if (!b.since) return null;
  return (
    <p className="q-stale">
      <b>Since then, {longDate(b.since.date)}:</b> {b.since.text}{' '}
      {b.since.cites.map((c, i) => {
        const e = 'base' in c ? getEntry(c.base) : undefined;
        return e ? <Link key={i} href={`/base/${e.slug}`}>{e.outlet}, {shortDate(e.published)}</Link> : null;
      })}
    </p>
  );
}
