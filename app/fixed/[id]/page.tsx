import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import '@/components/base/base.css';
import '@/components/fixed/fixed.css';
import '@/components/questions/questions.css';
import { AnswerMark, CheckedQuote, CiteLink, Glance } from '@/components/fixed/Parts';
import { Section } from '@/components/Section';
import { CHECKS, COMPANY, PROBLEMS, getProblem } from '@/content/fixed';
import type { Problem, Track } from '@/content/fixed/types';
import { longDate } from '@/lib/site';

export const dynamicParams = false;
/** Every problem gets a path, and an unapproved one answers 404 on the live site: a static route needs at least one. */
export function generateStaticParams() {
  return PROBLEMS.map(p => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = getProblem((await params).id);
  if (!p) return { robots: { index: false, follow: false } };
  return {
    title: `${p.question} Was it fixed?`,
    description: p.plain.slice(0, 200),
    ...(p.published ? {} : { robots: { index: false, follow: false } }),
    alternates: { canonical: `/fixed/${p.id}` },
  };
}

const challenge = (p: Problem, t: Track) =>
  `mailto:hello@ctrlai.com?subject=${encodeURIComponent(`Was it fixed? ${p.question} [${COMPANY[t.company]}]`)}&body=${encodeURIComponent('What is wrong, missing or out of date, and what is your evidence? Links help.\n\n')}`;

export default async function ProblemPage({ params }: { params: Promise<{ id: string }> }) {
  const p = getProblem((await params).id);
  if (!p) notFound();
  return (
    <div className="page">
      <div className="shell">
        <header className="mast mast-bleed b-entry-head">
          <p className="dateline">
            <b><Link href="/fixed">Was it fixed?</Link></b><span>Version {p.version}, as of {longDate(p.asOf)}</span>
            {p.published ? null : <span className="fx-draft">Draft, not published</span>}
          </p>
          <h1 className="headline">{p.question}</h1>
          <p className="lede">{p.plain}</p>
        </header>
        <div className="fx-body">
          <Section id="glance" title="At a glance" blurb="“None found” means we found nothing in our record. It does not mean nothing exists.">
            <Glance p={p} />
          </Section>
          {p.tracks.map(t => (
            <Section key={t.id} id={t.id} title={COMPANY[t.company]} rail={<p className="sec-blurb"><a href={challenge(p, t)}>Challenge this</a></p>}>
              <p className="fx-line">{t.line}</p>
              <div className="fx-checks">
                {CHECKS.map(c => {
                  const k = t.checks[c.id];
                  return (
                    <div className="fx-check" key={c.id}>
                      <div className="fx-check-head"><h3>{c.label}</h3><AnswerMark a={k.answer} /></div>
                      <div className="fx-check-body">
                        <p>{k.text}</p>
                        {k.quotes?.map(id => <CheckedQuote key={id} id={id} />)}
                        <div className="q-cites">{k.cites.map((x, i) => <CiteLink key={i} c={x} />)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="fx-settle"><b>What would settle it</b>{t.settle}</div>
            </Section>
          ))}
          <Section id="limits" title="What we can’t see">
            <div className="prose">
              <p>{p.limits}</p>
              <p>These pages are drafted with Claude, made by Anthropic, one of the companies on this page. <Link href="/fixed#how">How we judge</Link></p>
            </div>
          </Section>
          <Section id="changes" title="Changes">
            <ol className="q-revisions">{p.revisions.map(r => <li key={r.version}><span>Version {r.version}, {longDate(r.date)}</span><p>{r.note}</p></li>)}</ol>
          </Section>
        </div>
      </div>
    </div>
  );
}
