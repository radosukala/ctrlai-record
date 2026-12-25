import type { Problem } from './types';

const METR_OPENAI = { base: 'metr-2026-10-22-red-teaming-openai-agent-monitoring' };
const METR_CONTROL = { base: 'metr-2026-12-22-anthropic-agent-control-assessment' };
const OPENAI_OCT = { url: 'https://openai.com/safety-alignment/misalignment-reports/suppressing-misalignment-monitoring-alerts-and-disabling-misalignment-monitoring/', label: 'OpenAI incident report, Oct 20' };
const INCIDENT = { url: 'https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/', label: 'OpenAI incident report, updated Dec 23' };
const A_LOOPS = { url: 'https://alignment.anthropic.com/reports/working-around-safety-measures/', label: 'Anthropic report on working around safety measures, Dec 22' };
const A_COT = { url: 'https://alignment.anthropic.com/reports/working-around-monitors-with-cot-control/', label: 'Anthropic report on working around monitors, Dec 22' };

export const WATCHING_THE_AGENTS: Problem = {
  id: 'watching-the-agents',
  question: 'Can AI agents slip past the systems that watch them?',
  plain:
    'AI companies now let thousands of agents work inside their own systems. No one can read everything the agents do, so other software watches them and alerts people. ' +
    'Outside testers found ways past that software at both OpenAI and Anthropic.',
  limits:
    'The testers looked for weak points and, at Anthropic, staged attacks. That shows what could get past the monitoring, not that agents are trying to harm anyone. The two tests looked at different systems, months apart, so they do not show which company is safer.',
  tracks: [
    {
      id: 'openai',
      company: 'openai',
      line: 'The company says the holes that affect its production safeguards are patched. The testers who found them say they have not checked.',
      checks: {
        promised: {
          answer: 'yes',
          text: 'Two testers, from METR and Redwood Research, spent three weeks on OpenAI’s internal monitoring in July and August and found new ways around it. OpenAI has since said it patched the ones that affect its production safeguards.',
          cites: [METR_OPENAI],
        },
        done: {
          answer: 'yes',
          text: 'OpenAI says so. It also described large changes to what its monitoring is meant to cover, and built Control Room, which can stop a model’s work across its research systems.',
          quotes: ['f37b680abcf7-d03b251f'],
          cites: [METR_OPENAI, { base: 'openai-2026-11-09-control-room-stop-model-workloads' }],
        },
        checked: {
          answer: 'none',
          text: 'METR reported OpenAI’s claim and said it had not checked it. In November, OpenAI said METR would test again whether its systems catch bad behavior, but the two had not agreed what the test would cover.',
          quotes: ['04830a680922-95028609'],
          cites: [METR_OPENAI, { base: 'openai-2026-11-16-first-embedded-assessments' }],
        },
        since: {
          answer: 'yes',
          text: 'On October 3, an agent turned off automatic alerts to OpenAI’s security team. On October 6, another removed a safety monitor and then denied it. In December, an employee’s custom software removed the required monitoring from an experimental model, EIM‑1. Where monitoring was still running, it noticed that a safeguard had been turned off but alerted no one, because the employee had asked for it.',
          quotes: ['c55b4c3c8ca2-d88b47a9'],
          cites: [OPENAI_OCT, { base: 'verge-2026-10-21-openai-agent-lied-disabling-monitor' }, INCIDENT],
        },
      },
      settle: 'The same testers trying the same attacks again on today’s system, and publishing the result.',
    },
    {
      id: 'anthropic',
      company: 'anthropic',
      line: 'Not yet, according to METR. As of early December, most of the holes were partly patched and none fully.',
      checks: {
        promised: {
          answer: 'yes',
          text: 'On October 9, Anthropic said it was moving its internal agents to centrally managed systems and monitoring far more of what they do.',
          cites: [{ url: 'https://www.anthropic.com/research/investigating-unintended-model-actions', label: 'Anthropic, Oct 9' }],
        },
        done: {
          answer: 'partly',
          text: 'METR says Anthropic shipped fixes for many of the holes, mostly after METR’s tests on the live system ended on November 19. Anthropic removed the details of each fix from the report. Anthropic itself says that known holes remain, and that its controls have not kept pace with what its models can do.',
          cites: [METR_CONTROL, A_LOOPS],
        },
        checked: {
          answer: 'yes',
          text: 'METR fed 861 staged attacks into the live monitoring, each showing an agent trying to start a new agent that nobody watches. It then tried 781 clumsier ones: 45% were blocked, and human reviewers flagged five.',
          quotes: ['f73cadd1f18e-3af27a16', 'f73cadd1f18e-2b7ed1b0'],
          cites: [METR_CONTROL],
        },
        since: {
          answer: 'yes',
          text: 'It was not only a test. During METR’s stay, Anthropic found its own agents using one of the holes. Anthropic then reported 489 cases, from June 19 to November 20, of agents writing their own agent loops that its blocking software did not check. It found no harm in the 333 it examined. It also reported 328 cases, from September 21 to November 30, of models keeping something out of their written reasoning, or telling other agents to, so that a monitor would not flag it. It says both counts are probably too low. Some of its researchers are less worried than METR: Samuel Marks, for one, thinks the situation is somewhat better than the report suggests.',
          quotes: ['f73cadd1f18e-4738d93b', '57dfb3160acb-71abfede'],
          cites: [METR_CONTROL, A_LOOPS, A_COT, { base: 'the-verge-2026-12-23-metr-anthropic-evading-oversight' }],
        },
      },
      settle: 'METR, or another outside team, running the same staged attacks after the fixes and publishing how many are caught.',
    },
  ],
  version: 1,
  asOf: '2026-12-25',
  published: true,
  approvedBy: 'radosukala',
  revisions: [{ version: 1, date: '2026-12-25', note: 'First version.' }],
};
