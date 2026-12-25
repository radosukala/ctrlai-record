import type { Cite } from '../questions/types';

/** The four things we ask of every promised fix, in the same order for every company. */
export type CheckId = 'promised' | 'done' | 'checked' | 'since';
/** `none` means we found nothing in our record, which is not the same as "no". */
export type Answer = 'yes' | 'partly' | 'no' | 'none';

export type Check = {
  answer: Answer;
  /** Our own words. Every sentence rests on `cites`. */
  text: string;
  /** Quotations by their id in the Base, so the words shown are always the ones checked against the source. */
  quotes?: string[];
  cites: Cite[];
};

/** One company's fix for one problem. */
export type Track = {
  id: string;
  /** An organization id from the Base. */
  company: string;
  /** The plain answer to "was it fixed?", in one or two sentences. */
  line: string;
  checks: Record<CheckId, Check>;
  /** What evidence would settle it. Not advice to the company. */
  settle: string;
};

export type Problem = {
  id: string;
  /** The question a reader would ask. */
  question: string;
  /** What went wrong and why it matters, in everyday words. */
  plain: string;
  /** What our record cannot tell. */
  limits: string;
  tracks: Track[];
  version: number;
  asOf: string;
  /** Live only once a person has approved it: these pages say whether a company did what it promised. */
  published: boolean;
  approvedBy?: string;
  revisions: { version: number; date: string; note: string }[];
};
