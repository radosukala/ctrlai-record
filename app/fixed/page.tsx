import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import '@/components/base/base.css';
import '@/components/fixed/fixed.css';
import { Glance } from '@/components/fixed/Parts';
import { Section } from '@/components/Section';
import { CHECKS, COMPANY, VISIBLE } from '@/content/fixed';
import { longDate } from '@/lib/site';

const DRAFT = VISIBLE.some(p => !p.published);
export const metadata: Metadata = {
  title: 'Was it fixed?',
  description: 'AI companies said they would fix these safety problems. What they say they did, who outside has checked, and what has happened since, with every source.',
  alternates: { canonical: '/fixed' },
  ...(DRAFT || !VISIBLE.length ? { robots: { index: false, follow: false } } : {}),
};

export default function FixedPage() {
  if (!VISIBLE.length) notFound();
  const asOf = VISIBLE.reduce((d, p) => (p.asOf < d ? p.asOf : d), VISIBLE[0].asOf);
  return (
    <div className="page">
      <div className="shell">
        <header className="mast mast-bleed b-entry-head">
          <p className="dateline"><b>Was it fixed?</b><span>As of {longDate(asOf)}</span>{DRAFT ? <span className="fx-draft">Draft, not published</span> : null}</p>
          <h1 className="headline fx-index">They said they would fix it. Did they?</h1>
          <p className="lede">When an AI company has a safety problem, it says what it will change. We go back and look: what it says it did, whether anyone outside has checked, and whether the trouble came back.</p>
        </header>
        <div className="fx-body">
          <Section id="problems" title="The problems" blurb="“None found” means we found nothing in our record. It does not mean nothing exists.">
            <div className="fx-list">
              {VISIBLE.map(p => (
                <article className="fx-item" key={p.id}>
                  <h2><Link href={`/fixed/${p.id}`}>{p.question}</Link></h2>
                  <p>{p.plain}</p>
                  <Glance p={p} link />
                  <div className="fx-lines">{p.tracks.map(t => <p key={t.id}><b>{COMPANY[t.company]}:</b> {t.line}</p>)}</div>
                  <p><Link href={`/fixed/${p.id}`}>The evidence, with sources <span aria-hidden="true">→</span></Link></p>
                </article>
              ))}
            </div>
          </Section>
          <Section id="how" title="How we judge">
            <div className="prose">
              <p>We ask the same four questions of every company.</p>
              <ul>{CHECKS.map(c => <li key={c.id}><strong>{c.label}.</strong> {c.asks}</li>)}</ul>
              <p>A company saying a problem is fixed counts as its claim, not as proof. When a new failure has a different cause, we say so, and we do not call it a broken promise.</p>
              <p>So far this covers two companies, OpenAI and Anthropic, because they have disclosed the most. A company that is missing here has not been cleared; we have not done the work yet.</p>
              <p>These pages are drafted with Claude, which is made by Anthropic, one of the two companies on them. That is a conflict of interest. Every claim links to its source so you can check us.</p>
              <p>Something wrong or missing? Write to <a href="mailto:hello@ctrlai.com">hello@ctrlai.com</a>. The companies are welcome to answer too.</p>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
