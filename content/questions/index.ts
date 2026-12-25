import { BEYOND_CONTROL } from './beyond-control';
import { WORK_AND_MONEY } from './work-and-money';
import { ENTRIES } from '../base';
import type { Question } from './types';

export const QUESTIONS: Question[] = [BEYOND_CONTROL, WORK_AND_MONEY];

/** A question page is live only once it is published; in development, and with QUESTIONS_FORCE_PUBLIC=1, all show. */
export const visible = (q: Question) => q.published || process.env.NODE_ENV !== 'production' || process.env.QUESTIONS_FORCE_PUBLIC === '1';
export const getQuestion = (id: string) => QUESTIONS.find(q => q.id === id && visible(q));

/** Entries on the question published after its answer was last revised: read and filed by the Radar, not yet weighed in the
 *  answer. Shown beside every answer, so an old one can never pass for a current one. */
export const notYetWeighed = (q: Question) => {
  const later = ENTRIES.filter(e => e.topics.includes(q.id) && e.published > q.asOf);
  return { entries: later.length, evidence: later.filter(e => e.change?.kind === 'evidence').length };
};

/** Every decision the visible answers bear on, with the question it comes from: who decides, and where it stands. */
export const DECISIONS = QUESTIONS.filter(visible).flatMap(q => q.decisions.map(d => ({ ...d, question: q.id, questionText: q.question })));
