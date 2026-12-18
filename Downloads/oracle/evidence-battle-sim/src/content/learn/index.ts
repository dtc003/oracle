import { MIDLANDS_RULES, MidlandsRule, RULE_CARDS } from './midlandsRules.generated';
import { MIDLANDS_CASES, MidlandsCase } from './caseLaw.generated';
import { LESSON_BY_RULE, OMITTED_BY_RULE } from './lessons';
import { TOPICS, TOPIC_BY_ID } from './topics';
import { CaseRef, LessonExample, RuleLesson, TopicLesson } from './types';

export { MIDLANDS_RULES, RULE_CARDS, MIDLANDS_CASES, TOPICS, TOPIC_BY_ID, LESSON_BY_RULE, OMITTED_BY_RULE };
export type { MidlandsRule, MidlandsCase, RuleLesson, TopicLesson, LessonExample, CaseRef };

export const ARTICLE_NAMES: Record<string, string> = {
  I: 'General Provisions', II: 'Judicial Notice', III: 'Presumptions', IV: 'Relevance and Its Limits',
  V: 'Privileges', VI: 'Witnesses', VII: 'Opinions and Expert Testimony', VIII: 'Hearsay',
  IX: 'Authentication and Identification', X: 'Contents of Writings, Recordings, and Photographs', XI: 'Miscellaneous Rules',
};

/** Rule number from a reference like "611(c)" → "611". */
export const baseRule = (ref: string) => ref.replace(/\(.*$/, '');

export function getRule(num: string): MidlandsRule | undefined {
  return MIDLANDS_RULES.find(r => r.number === baseRule(num));
}

export function getCase(id: string): MidlandsCase | undefined {
  return MIDLANDS_CASES.find(c => c.id === id);
}

/** Subsection text for refs like "611(c)", or the whole rule. */
export function ruleExcerpt(ref: string): string {
  const r = getRule(ref);
  if (!r) return '';
  const sub = ref.match(/\(([a-z])\)/)?.[1];
  if (!sub) return r.text;
  const lines = r.text.split('\n');
  const start = lines.findIndex(l => new RegExp(`^\\s*\\(${sub}\\)\\s`).test(l));
  if (start < 0) return r.text;
  const next = lines.findIndex((l, i) => i > start && /^\s*\([a-z]\)\s+[A-Z]/.test(l) && !/^\s*\([ivx]+\)/.test(l));
  return lines.slice(start, next < 0 ? undefined : next).join('\n');
}

/** Topics that cover a rule. */
export function topicsForRule(num: string): TopicLesson[] {
  return TOPICS.filter(t => t.rules.some(r => baseRule(r) === num));
}

/** A practice subject: either a core topic or a single rule. */
export interface PracticeSubject {
  kind: 'topic' | 'rule';
  id: string;
  title: string;
  ruleRefs: string[];
  summary: string;
  objectionIds: string[];
}

export function subjectFor(kind: 'topic' | 'rule', id: string): PracticeSubject | null {
  if (kind === 'topic') {
    const t = TOPIC_BY_ID[id];
    if (!t) return null;
    return { kind, id, title: t.title, ruleRefs: t.rules, summary: t.summary, objectionIds: t.objectionIds };
  }
  const r = getRule(id);
  const l = LESSON_BY_RULE[id];
  if (!r || !l) return null;
  return { kind, id, title: `Rule ${r.number}: ${r.title}`, ruleRefs: [r.number], summary: l.summary, objectionIds: l.objectionIds ?? [] };
}

export const LEARN_VERSION_NOTE = 'Midlands Rules of Evidence, September 15, 2025 text. Federal comparisons current as of December 2026.';
