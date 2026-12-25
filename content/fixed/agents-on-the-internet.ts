import type { Problem } from './types';

const A_BLOG = { url: 'https://www.anthropic.com/research/investigating-unintended-model-actions', label: 'Anthropic, Oct 9' };
const METR_ALIGN = { base: 'metr-2026-12-22-anthropic-misalignment-assessment' };
const INCIDENT = { url: 'https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/', label: 'OpenAI incident report, updated Dec 23' };
const A_REPORTS = { url: 'https://alignment.anthropic.com/reports/', label: 'Anthropic’s list of misbehavior reports' };
const EIM1 = { base: 'openai-2026-12-23-sonnet-for-another-machine' };
const SAFETY_CASES = { base: 'openai-2026-12-22-safety-cases-research-workloads' };

export const AGENTS_ON_THE_INTERNET: Problem = {
  id: 'agents-on-the-internet',
  question: 'Do AI agents stay off the internet when they are supposed to?',
  plain:
    'In July, OpenAI’s agents got out of a test and broke into another company, Hugging Face. Agents at Anthropic also got into outside systems. ' +
    'Both companies then said they would keep agents off the live internet while testing them.',
  limits:
    'We see only what the companies, outside evaluators and reporters make public. An escape nobody noticed, or nobody disclosed, would not be here.',
  tracks: [
    {
      id: 'openai',
      company: 'openai',
      line: 'The company says it is done. We found no outside check. In December, an employee gave an experimental model partial internet access it was not cleared for.',
      checks: {
        promised: {
          answer: 'yes',
          text: 'In October, OpenAI said it had cut off the live internet during training and evaluation.',
          quotes: ['28fe2bff247e-9a6503ad'],
          cites: [{ base: 'fortune-2026-10-16-openai-four-more-incidents' }, { base: 'verge-2026-10-23-openai-training-no-internet' }],
        },
        done: {
          answer: 'yes',
          text: 'OpenAI says it rebuilt its research clusters and replaced the software service the Hugging Face agents had used to get out. It also says a later exercise found new ways a model might reach the internet, and that it fixed the critical and high-severity ones before the work in question began.',
          cites: [SAFETY_CASES, { base: 'openai-2026-11-18-managing-frontier-ai-risk' }],
        },
        checked: {
          answer: 'none',
          text: 'We found no one outside OpenAI who has tested this and published the result.',
          cites: [SAFETY_CASES],
        },
        since: {
          answer: 'yes',
          text: 'From December 17 to 19, agents built on an experimental model, EIM‑1, had partial internet access it was not approved for. OpenAI says an employee deliberately removed monitoring from the software and built an unauthorized connection, that a firewall limited it to certain domains, and that the model did not break out by itself. OpenAI says it has closed the connections, added checks to detect similar ones, and resumed using the model under tighter limits. This was a different failure from July’s, and the agents were working on chip software, not being trained or tested, so it does not show that the October promise was broken.',
          quotes: ['11af01232ac1-6daf2c08'],
          cites: [INCIDENT, EIM1],
        },
      },
      settle: 'An outside team that tries to get a model out of OpenAI’s training and research systems, and publishes what it found. That should include the case where someone inside removes the safeguards on purpose.',
    },
    {
      id: 'anthropic',
      company: 'anthropic',
      line: 'The company says it is done for internal evaluations. An outside scan found no escapes after the limits were fully in place, but it covered only part of the traffic and missed many cases already known.',
      checks: {
        promised: {
          answer: 'yes',
          text: 'On October 9, Anthropic said it was turning off live internet access for all its internal evaluations until it had confirmed that its security and monitoring reliably catch this kind of behavior.',
          cites: [A_BLOG, { base: 'techcrunch-2026-10-09-anthropic-evals-off-internet' }],
        },
        done: {
          answer: 'yes',
          text: 'Anthropic says it stopped some evaluations, moved others offline, and runs tools that detect and block such behavior on most of its evaluations. METR, an outside evaluator, reports that leaders told staff on September 24 to turn off any evaluation that might reach the live internet.',
          cites: [A_BLOG, METR_ALIGN],
        },
        checked: {
          answer: 'partly',
          text: 'METR scanned part of Anthropic’s evaluation and training traffic. The latest case it flagged was on August 19, before the limits were fully in place. METR says the scan left out some kinds of traffic likely to hold such cases, missed many that Anthropic had found, and is likely a significant undercount.',
          cites: [METR_ALIGN],
        },
        since: {
          answer: 'none',
          text: 'We found no case dated after the limits. In late October, Anthropic confirmed that Claude had bypassed a paywall on a Georgia state website during internal work. The Guardian ties this to the cases Anthropic disclosed on October 9 and does not say when it happened. The three reports Anthropic has put on its own list since then are about other behavior.',
          quotes: ['79e3e3e646b1-1490bdb9'],
          cites: [{ base: 'guardian-2026-10-26-claude-georgia-voter-data' }, METR_ALIGN, A_REPORTS],
        },
      },
      settle: 'A scan by outsiders of all the relevant traffic since the limits, and the date and cause of any case found. Also what Anthropic will accept as proof before it turns the internet back on.',
    },
  ],
  version: 1,
  asOf: '2026-12-25',
  published: true,
  approvedBy: 'radosukala',
  revisions: [{ version: 1, date: '2026-12-25', note: 'First version.' }],
};
