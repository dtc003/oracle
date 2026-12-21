import { ExaminationType, WitnessArchetype } from '../../types';

/** A Midlands case and why it matters for this lesson. */
export interface CaseRef { id: string; why: string }

export type Verdict = 'Objectionable' | 'Proper' | 'Close call';

export interface LessonExample {
  /** One line of context: who is testifying, which side, what's going on. */
  setup: string;
  q?: string;
  a?: string;
  verdict: Verdict;
  why: string;
}

/** A deep lesson on one of the objections students raise most (crosses several rules). */
export interface TopicLesson {
  id: string;
  title: string;
  rules: string[];
  summary: string;
  explanation: string[];
  /** The test, as a checklist the student can run in their head. */
  test: string[];
  sayIt: string[];
  respond: string[];
  examples: LessonExample[];
  pitfalls: string[];
  realWorld: string[];
  /** How this rulebook differs from the other one students might know (Utah lessons compare with AMTA). */
  differences?: string[];
  caseLaw?: CaseRef[];
  /** Objection ids in the battle engine, for "full examination" practice. */
  objectionIds: string[];
  battle: { examType: ExaminationType; witness: WitnessArchetype | 'RANDOM' };
}

/** A lesson for one Midlands rule. */
export interface RuleLesson {
  rule: string;
  summary: string;
  explanation: string[];
  examples?: LessonExample[];
  realWorld?: string[];
  differences?: string[];
  sayIt?: string[];
  respond?: string[];
  caseLaw?: CaseRef[];
  topics?: string[];
  objectionIds?: string[];
  /** false for definitional rules where a drill makes no sense (e.g. Rule 1103). */
  practice?: boolean;
}

/** What a rule Midlands omits does in real courtrooms. */
export interface OmittedNote {
  rule: string;
  federalTitle: string;
  note: string;
}
