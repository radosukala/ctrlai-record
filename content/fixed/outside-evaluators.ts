import type { Problem } from './types';

const PLEDGE = { base: 'lesswrong-2026-10-12-employee-like-not-employee-level' };
const PILOTS = { base: 'openai-2026-11-16-first-embedded-assessments' };
const BARNES = { base: 'lesswrong-2026-11-28-openai-somewhat-embeds-evaluators' };
const TC_METR = { base: 'techcrunch-2026-10-15-anthropic-metr-employee-access' };
const METR_CONTROL = { base: 'metr-2026-12-22-anthropic-agent-control-assessment' };
const METR_RD = { base: 'metr-2026-11-05-anthropic-ai-rd-acceleration' };

export const OUTSIDE_EVALUATORS: Problem = {
  id: 'outside-evaluators',
  question: 'Do outside evaluators really get to look inside?',
  plain:
    'For years, AI companies mostly tested their own models and told us the result. In September, Anthropic and OpenAI said independent evaluators would get access like an employee’s. ' +
    'It matters because an outsider can only report what they are allowed to see.',
  limits:
    'We rely on what evaluators and companies say about their agreements. The full contracts are not in our record, and evaluators need the companies’ goodwill to keep their access.',
  tracks: [
    {
      id: 'openai',
      company: 'openai',
      line: 'Partly. Four outside groups have pilots, but the one whose terms are best documented has tight limits, and critics, including Buck Shlegeris of Redwood Research, say this is not the access that was promised.',
      checks: {
        promised: {
          answer: 'yes',
          text: 'On September 12, OpenAI’s CEO Sam Altman answered Anthropic’s proposal with the same pledge.',
          quotes: ['c6d3830417d0-00a77670'],
          cites: [PLEDGE, { base: 'alignment-forum-2026-10-12-openai-cant-self-police' }],
        },
        done: {
          answer: 'partly',
          text: 'On November 16, OpenAI announced pilots with Apollo Research, Goodfire, METR and Transluce. Apollo may publish its own conclusions. But it sees only agreed claims, models and periods, speaks only with staff OpenAI has authorized, and OpenAI can limit the evidence it makes public.',
          quotes: ['ebd9eb949639-11b7a49b'],
          cites: [PILOTS],
        },
        checked: {
          answer: 'yes',
          text: 'The evaluators have described the access themselves. When someone suggested they could speak freely, off the record, with anyone at OpenAI, Elizabeth Barnes of METR corrected it.',
          quotes: ['e51b67a6959c-60725701'],
          cites: [PILOTS, BARNES],
        },
        since: {
          answer: 'yes',
          text: 'The terms are in dispute. Buck Shlegeris of Redwood Research says they fall short of the pledge. Lama Ahmad of OpenAI says the limits are not meant to restrict conversations.',
          quotes: ['ebd9eb949639-cecfd6d6', 'e51b67a6959c-ecb7c9fe'],
          cites: [PILOTS, BARNES],
        },
      },
      settle: 'A published report from one of the four pilots that says what the evaluators asked for, what they were refused and what was removed.',
    },
    {
      id: 'anthropic',
      company: 'anthropic',
      line: 'Largely yes, with one evaluator. METR worked inside and published findings that are bad for Anthropic. Anthropic could still remove details and delay publication, and it did both.',
      checks: {
        promised: {
          answer: 'yes',
          text: 'CEO Dario Amodei made the offer in a September essay. The essay says “employee-like” access; Amodei’s post about it said “employee-level”.',
          quotes: ['c6d3830417d0-c7bf0d65'],
          cites: [PLEDGE, TC_METR],
        },
        done: {
          answer: 'yes',
          text: 'In October, six METR researchers got company laptops, office space and internal tools. METR was then the only evaluator at this level. Others got less, and those in the lowest tier needed Anthropic’s approval to publish.',
          quotes: ['e925c3137a8a-bfe78c26'],
          cites: [TC_METR],
        },
        checked: {
          answer: 'yes',
          text: 'METR published two reports on December 22. For the one on monitoring, it says it had Slack, much of the internal code, hundreds of millions of agent transcripts and interviews with over a dozen staff, and that Anthropic removed nothing further that was material to its conclusions, except where the report says so.',
          cites: [METR_CONTROL, { base: 'metr-2026-12-22-anthropic-misalignment-assessment' }],
        },
        since: {
          answer: 'partly',
          text: 'An earlier METR report, on November 5, lost much of its evidence to Anthropic’s redactions. In December, Anthropic extended its time to ask for redactions and used a contract right to move METR’s publication by a day, to December 22. METR says Anthropic gave the release of Opus 5.6 as the reason.',
          quotes: ['419825f7f3a6-34f4e982'],
          cites: [METR_RD, METR_CONTROL],
        },
      },
      settle: 'The same access for more than one evaluator, on terms that do not depend on the company’s goodwill.',
    },
  ],
  version: 1,
  asOf: '2026-12-25',
  published: true,
  approvedBy: 'radosukala',
  revisions: [{ version: 1, date: '2026-12-25', note: 'First version.' }],
};
