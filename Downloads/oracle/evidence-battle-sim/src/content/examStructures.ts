import { ExaminationType, WitnessArchetype } from '../types';

/**
 * How a skilled mock trial attorney structures each kind of examination.
 * The generator follows these chapter structures so the whole examination
 * reads like a prepared one, not a string of unrelated questions.
 */
export interface ArchetypeSpec {
  label: string;
  short: string;
  witnessBrief: string; // what the case-file generator should create
  direct: string[];     // chapter structure for direct
  cross: string[];      // chapter structure for cross
  naturalIssues: string[]; // objection ids that arise naturally for this witness
}

export const ARCHETYPES: Record<WitnessArchetype, ArchetypeSpec> = {
  LAY: {
    label: 'Lay eyewitness',
    short: 'A bystander who saw or heard key events.',
    witnessBrief: 'A neutral or semi-neutral lay eyewitness (neighbor, customer, coworker, passerby) who perceived part of the key event but not all of it.',
    direct: [
      'Introduce and humanize the witness (who they are, work, ties to the area)',
      'Why the witness was present; set the scene (location, lighting, distance, vantage point)',
      'The event, told chronologically with sensory detail',
      'What the witness did immediately afterward; who they spoke with',
      'Identify or authenticate an exhibit (photo, diagram, text message) if the case has one',
      'Close on the single most important fact the witness perceived',
    ],
    cross: [
      'Lock in limits of perception (distance, lighting, obstructions, duration)',
      'Distractions and divided attention at the time',
      'Relationship to a party or other bias/interest',
      'Prior statement: details left out or inconsistent',
      'Facts the witness did NOT see (gaps in the timeline)',
    ],
    naturalIssues: ['hearsay', 'speculation', 'personal_knowledge', 'leading', 'narrative', 'lay_opinion', 'compound', 'argumentative', 'assumes_facts'],
  },
  PARTY: {
    label: 'Party witness',
    short: 'The plaintiff, defendant, or another party with a stake in the outcome.',
    witnessBrief: 'A party to the case (plaintiff, defendant, or the business owner/manager of a party). Sympathetic but interested in the outcome.',
    direct: [
      'Humanize: background, family, work, values',
      'Relationship and history with the opposing party',
      'The key events from the party’s perspective, chronologically',
      'Documents the party created or received (contract, emails, texts) with foundation',
      'Impact or damages (civil) or the party’s explanation/denial (criminal or defense)',
      'Close with a clear, sympathetic statement of what happened',
    ],
    cross: [
      'Interest in the outcome and what the party stands to gain',
      'Admissions that help the cross-examiner’s theory',
      'Things the party could have done but didn’t',
      'Inconsistencies between testimony and documents the party wrote',
      'Prior statements or prior acts that undercut credibility',
    ],
    naturalIssues: ['hearsay', 'relevance', 'unfair_prejudice', 'character', 'leading', 'narrative', 'speculation', 'argumentative', 'compound', 'non_responsive'],
  },
  CHARACTER: {
    label: 'Character witness',
    short: 'Testifies to a party’s reputation or a pertinent trait.',
    witnessBrief: 'A character witness (pastor, longtime employer, coach, neighbor) who knows a party well and will testify to a pertinent trait such as honesty or peacefulness.',
    direct: [
      'Who the witness is and their standing in the community',
      'How long and in what settings they have known the party',
      'Foundation: familiarity with the party’s reputation in the community, or basis for a personal opinion',
      'The opinion or reputation for the specific pertinent trait (reputation or opinion only, not specific acts)',
      'Close on the trait in plain language',
    ],
    cross: [
      'Limited contact: how often they actually see the party, and in which settings',
      'Bias: friendship, loyalty, or benefit to the witness',
      '"Have you heard / did you know" questions about specific instances inconsistent with the trait',
      'The witness was not present for the events in this case',
    ],
    naturalIssues: ['character_method', 'character', 'lack_foundation', 'relevance', 'leading', 'hearsay', 'speculation', 'personal_knowledge', 'argumentative'],
  },
  EXPERT: {
    label: 'Expert witness',
    short: 'A qualified expert offering opinions.',
    witnessBrief: 'An expert witness (e.g. accident reconstructionist, physician, forensic accountant, fire investigator, engineer) retained by one side, with a written report as an exhibit.',
    direct: [
      'Qualifications: education, training, experience, publications, prior testimony',
      'Tender the witness as an expert in a specific field',
      'Assignment and materials reviewed; methodology and why it is reliable',
      'Opinions, stated clearly, each to a reasonable degree of certainty in the field',
      'Bases for each opinion, tied to the facts of the case',
      'Close by restating the key opinion',
    ],
    cross: [
      'Gaps in qualifications for this specific field',
      'Compensation, who retained them, and frequency testifying for one side',
      'Materials not reviewed and tests not performed',
      'Assumptions the opinion depends on that may be false',
      'Alternative explanations the expert cannot rule out',
    ],
    naturalIssues: ['expert_opinion', 'lack_foundation', 'narrative', 'leading', 'hearsay', 'speculation', 'compound', 'argumentative', 'assumes_facts'],
  },
  POLICE: {
    label: 'Police officer',
    short: 'An officer or investigator who responded and wrote a report.',
    witnessBrief: 'A police officer, detective, or fire/safety investigator who responded to the scene, interviewed people, collected evidence, and wrote a report (an exhibit).',
    direct: [
      'Training, experience, and assignment',
      'Dispatch: what call came in and arrival at the scene',
      'Observations at the scene',
      'Actions taken: interviews, evidence collected, measurements, photographs',
      'The report: when and how it was written; identify it as an exhibit',
      'Conclusion or arrest decision, within the officer’s knowledge',
    ],
    cross: [
      'What the officer did not do (tests not run, witnesses not interviewed, evidence not collected)',
      'Reliance on what others told the officer',
      'Omissions and inaccuracies in the report',
      'Arrival time: the officer did not see the event itself',
      'Assumptions and conclusions beyond the officer’s observations',
    ],
    naturalIssues: ['hearsay', 'speculation', 'lay_opinion', 'expert_opinion', 'personal_knowledge', 'lack_foundation', 'leading', 'narrative', 'compound', 'argumentative'],
  },
};

export const ARCHETYPE_ORDER: WitnessArchetype[] = ['LAY', 'PARTY', 'CHARACTER', 'EXPERT', 'POLICE'];

export function pickArchetype(choice?: WitnessArchetype | 'RANDOM'): WitnessArchetype {
  if (choice && choice !== 'RANDOM') return choice;
  return ARCHETYPE_ORDER[Math.floor(Math.random() * ARCHETYPE_ORDER.length)];
}

export function structureFor(a: WitnessArchetype, t: ExaminationType): string[] {
  return t === 'CROSS' ? ARCHETYPES[a].cross : ARCHETYPES[a].direct;
}
