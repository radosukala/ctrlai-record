import { ENTRIES } from '../base';
import { AGENTS_ON_THE_INTERNET } from './agents-on-the-internet';
import { OUTSIDE_EVALUATORS } from './outside-evaluators';
import type { Answer, CheckId, Problem } from './types';
import { WATCHING_THE_AGENTS } from './watching-the-agents';

export const PROBLEMS: Problem[] = [AGENTS_ON_THE_INTERNET, WATCHING_THE_AGENTS, OUTSIDE_EVALUATORS];

/** In development, and with FIXED_FORCE_PUBLIC=1, drafts show too. On the live site, only what a person has approved. */
export const visible = (p: Problem) => p.published || process.env.NODE_ENV !== 'production' || process.env.FIXED_FORCE_PUBLIC === '1';
export const VISIBLE = PROBLEMS.filter(visible);
export const getProblem = (id: string) => VISIBLE.find(p => p.id === id);

export const CHECKS: { id: CheckId; label: string; asks: string }[] = [
  { id: 'promised', label: 'Promised', asks: 'Did the company say it would fix it, or that it had?' },
  { id: 'done', label: 'Company says done', asks: 'Does the company, or anyone inside with it, say the fix is in place?' },
  { id: 'checked', label: 'Checked from outside', asks: 'Has someone outside the company looked, and published what they found?' },
  { id: 'since', label: 'Trouble since', asks: 'Has the same problem, or a close relative, come up again?' },
];
export const ANSWER: Record<Answer, string> = { yes: 'Yes', partly: 'Partly', no: 'No', none: 'None found' };

export const COMPANY: Record<string, string> = { openai: 'OpenAI', anthropic: 'Anthropic' };

const QUOTES = new Map(ENTRIES.flatMap(e => e.quotes.map(q => [q.id, { quote: q, entry: e }] as const)));
export const getQuote = (id: string) => QUOTES.get(id);
