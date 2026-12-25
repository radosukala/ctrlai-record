import Link from 'next/link';
import { getEntry, nameOf } from '@/content/base';
import { ANSWER, CHECKS, COMPANY, getQuote } from '@/content/fixed';
import type { Answer, Problem } from '@/content/fixed/types';
import type { Cite } from '@/content/questions/types';
import { shortDate } from '@/lib/site';

/** A shape and a word, never color alone. The shape says how much we found, not whether it is good news. */
export function AnswerMark({ a }: { a: Answer }) {
  return <span className={`fx-a fx-a-${a}`}><i aria-hidden="true" />{ANSWER[a]}</span>;
}

export function CiteLink({ c }: { c: Cite }) {
  if ('base' in c) {
    const e = getEntry(c.base);
    return e ? <Link href={`/base/${e.slug}`}>{e.outlet}, {shortDate(e.published)}</Link> : null;
  }
  if ('page' in c) return <Link href={c.page}>{c.label}</Link>;
  return <a href={c.url}>{c.label}</a>;
}

/** A quotation from the Base, shown exactly as it was checked against its source. */
export function CheckedQuote({ id }: { id: string }) {
  const found = getQuote(id);
  if (!found) return null;
  const { quote, entry } = found;
  return (
    <figure className="fx-quote">
      <blockquote>“<span className="hl">{quote.text}</span>”</blockquote>
      <figcaption><b>{nameOf(quote.speaker)}</b>{quote.hand === 'reported' ? `, quoted by ${entry.outlet}` : ''} <Link href={`/base/${entry.slug}#${quote.id}`}>Source</Link></figcaption>
    </figure>
  );
}

/** One problem at a glance: each company against the four checks. On a phone every company becomes its own block. */
export function Glance({ p, link }: { p: Problem; link?: boolean }) {
  return (
    <table className="fx-table">
      <caption className="sr-only">{p.question}</caption>
      <thead><tr><th scope="col">Company</th>{CHECKS.map(c => <th scope="col" key={c.id}>{c.label}</th>)}</tr></thead>
      <tbody>
        {p.tracks.map(t => (
          <tr key={t.id}>
            <th scope="row">{link ? <Link href={`/fixed/${p.id}#${t.id}`}>{COMPANY[t.company]}</Link> : <a href={`#${t.id}`}>{COMPANY[t.company]}</a>}</th>
            {CHECKS.map(c => <td key={c.id} data-label={c.label}><AnswerMark a={t.checks[c.id].answer} /></td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
