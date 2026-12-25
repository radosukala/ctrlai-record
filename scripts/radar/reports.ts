/**
 * The AI companies' own lists of incidents and misbehavior, which have no feed: OpenAI's "Misalignment and control reports
 * and notices" and Anthropic's Alignment Blog "Reports". Read as pages, once a day, under the Radar's own name.
 *
 * Both layouts are read by pattern, so a redesign would break the reading. That must never look like a quiet day: a page
 * that gives no reports, or fewer than it says it has, is an error, which the run reports as a failed source.
 */
import { base, plain, type Item, type Source } from './feeds';

export type Report = { title: string; url: string; excerpt: string; /** YYYY-MM-DD, as the company gives it. */ posted: string; updated?: string };

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** OpenAI sends every report in the page's data; the page itself lists the first 20, by the date of the incident. */
function openai(src: Source, html: string): Report[] {
  const data = [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)].map(m => JSON.parse(m[1]) as string).join('');
  const str = '"((?:[^"\\\\]|\\\\.)*)"';
  const item = new RegExp(`\\{"title":${str},"href":${str}[^{}]*?"description":${str}[^{}]*?"reportDates":(\\{[^{}]*\\})`, 'g');
  const out = [...data.matchAll(item)].flatMap(m => {
    const [title, href, excerpt] = [m[1], m[2], m[3]].map(s => JSON.parse(`"${s}"`) as string);
    const dates = JSON.parse(m[4]) as { firstPosted?: string; lastUpdated?: string };
    const day = (d?: string) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : undefined);
    const posted = day(dates.firstPosted) ?? day(dates.lastUpdated);
    return posted ? [{ title, url: new URL(href, src.url).href, excerpt, posted, updated: day(dates.lastUpdated) }] : [];
  });
  const says = Number(plain(html.replace(/<script[\s\S]*?<\/script>/gi, ' ')).match(/\b(\d+) results\b/)?.[1] ?? 0);
  if (out.length < says) throw new Error(`the page says ${says} reports and we could read ${out.length}: its layout has probably changed`);
  return out;
}

/** Anthropic's list: one link per report, with "Published December 22nd, 2026". */
function anthropic(src: Source, html: string): Report[] {
  const links = [...html.matchAll(/<a href="([^"]+)" class="note"[^>]*>([\s\S]*?)<\/a>/g)];
  const out = links.flatMap(([, href, body]) => {
    const d = plain(body).match(/Published ([A-Z][a-z]+) (\d{1,2})(?:st|nd|rd|th)?, (\d{4})/);
    const month = d ? MONTHS.indexOf(d[1].toLowerCase()) + 1 : 0;
    if (!d || !month) return [];
    const part = (re: RegExp) => plain(body.match(re)?.[1] ?? '');
    return [{ title: part(/<h3[^>]*>([\s\S]*?)<\/h3>/), url: new URL(href, src.url).href, excerpt: part(/<div class="description">([\s\S]*?)<\/div>/), posted: `${d[3]}-${String(month).padStart(2, '0')}-${d[2].padStart(2, '0')}` }];
  });
  if (out.length < links.length) throw new Error(`the page lists ${links.length} reports and we could read ${out.length}: its layout has probably changed`);
  return out;
}

export function readReports(src: Source, html: string): Report[] {
  const out = new URL(src.url).hostname.endsWith('openai.com') ? openai(src, html) : anthropic(src, html);
  if (!out.length) throw new Error('no reports found on the page: its layout has probably changed');
  return out;
}

/** The same reports as items for the run. The companies give a day and no time, so every item carries noon UTC. */
export const parseReports = (src: Source, html: string): Item[] =>
  readReports(src, html).map(r => base(src, r.title, r.url, `${r.posted}T12:00:00.000Z`, r.excerpt));
