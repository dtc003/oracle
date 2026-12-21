import { createContext, useContext } from 'react';
import { AMTA_RULES_TEXT } from '../amtaRules';
import { MIDLANDS_RULES, MidlandsRule, RULE_CARDS, RuleCard } from './midlandsRules.generated';
import { MIDLANDS_CASES, MidlandsCase } from './caseLaw.generated';
import { LESSON_BY_RULE, OMITTED_BY_RULE } from './lessons';
import { TOPICS, TOPIC_BY_ID } from './topics';
import { OmittedNote, RuleLesson, TopicLesson } from './types';
import { UTAH_ARTICLE_NAMES, UTAH_CARDS, UTAH_OMITTED, UTAH_RULES, UTAH_RULES_TEXT, UTAH_VERSION_NOTE } from './utah/utahRules';
import { UTAH_RULE_LESSONS } from './utah/utahLessons';
import { UTAH_TOPICS, UTAH_TOPIC_BY_ID } from './utah/utahTopics';

/** The rulebooks Learn mode can teach. Students switch with the toggle at the top of Learn. */
export type LearnRuleset = 'AMTA' | 'UTAH';

export interface LearnPack {
  id: LearnRuleset;
  /** Short name for the toggle. */
  label: string;
  /** Full name of the evidence rules. */
  rulesName: string;
  /** "Midlands" or "Utah", for sentences like "Omitted in Midlands". */
  shortName: string;
  rules: MidlandsRule[];
  cards: RuleCard[];
  topics: TopicLesson[];
  topicById: Record<string, TopicLesson>;
  lessonByRule: Record<string, RuleLesson>;
  omittedByRule: Record<string, OmittedNote>;
  cases: MidlandsCase[];
  articleNames: Record<string, string>;
  versionNote: string;
  /** Whole rulebook text for the AI coach and drill writer. */
  fullText: string;
  /** Who the students are, for the AI's system prompt. */
  audience: string;
  /** A note shown where case law would be. */
  caseLawNote: string;
}

const AMTA_ARTICLES: Record<string, string> = {
  I: 'General Provisions', II: 'Judicial Notice', III: 'Presumptions', IV: 'Relevance and Its Limits',
  V: 'Privileges', VI: 'Witnesses', VII: 'Opinions and Expert Testimony', VIII: 'Hearsay',
  IX: 'Authentication and Identification', X: 'Contents of Writings, Recordings, and Photographs', XI: 'Miscellaneous Rules',
};

export const AMTA_PACK: LearnPack = {
  id: 'AMTA',
  label: 'AMTA (Midlands)',
  rulesName: 'Midlands Rules of Evidence',
  shortName: 'Midlands',
  rules: MIDLANDS_RULES,
  cards: RULE_CARDS,
  topics: TOPICS,
  topicById: TOPIC_BY_ID,
  lessonByRule: LESSON_BY_RULE,
  omittedByRule: OMITTED_BY_RULE,
  cases: MIDLANDS_CASES,
  articleNames: AMTA_ARTICLES,
  versionNote: 'Midlands Rules of Evidence, September 15, 2025 text. Federal comparisons current as of December 2026.',
  fullText: AMTA_RULES_TEXT,
  audience: 'students in American Mock Trial Association (AMTA) competition, under the Midlands Rules of Evidence',
  caseLawNote: 'From the Midlands case law bundled with the app. Case law changes with each season\'s case packet.',
};

export const UTAH_PACK: LearnPack = {
  id: 'UTAH',
  label: 'Utah',
  rulesName: 'Utah Simplified Mock Trial Rules of Evidence',
  shortName: 'Utah',
  rules: UTAH_RULES,
  cards: UTAH_CARDS,
  topics: UTAH_TOPICS,
  topicById: UTAH_TOPIC_BY_ID,
  lessonByRule: Object.fromEntries(UTAH_RULE_LESSONS.map(l => [l.rule, l])),
  omittedByRule: UTAH_OMITTED,
  cases: [],
  articleNames: UTAH_ARTICLE_NAMES,
  versionNote: UTAH_VERSION_NOTE,
  fullText: UTAH_RULES_TEXT,
  audience: 'high school students in the Utah State Mock Trial competition, under the Utah Simplified Mock Trial Rules of Evidence and the Utah Rules of Competition (all trials are bench trials)',
  caseLawNote: 'Utah\'s case-specific law comes with each year\'s case packet and isn\'t in the app yet.',
};

export const PACKS: Record<LearnRuleset, LearnPack> = { AMTA: AMTA_PACK, UTAH: UTAH_PACK };

export const LearnPackContext = createContext<LearnPack>(AMTA_PACK);
export const useLearnPack = () => useContext(LearnPackContext);

/* ---------------- helpers that work on any pack ---------------- */

/** Rule number from a reference like "611(c)" → "611". */
export const baseRule = (ref: string) => ref.replace(/\(.*$/, '');

export function packRule(pack: LearnPack, num: string): MidlandsRule | undefined {
  return pack.rules.find(r => r.number === baseRule(num));
}

export function packCase(pack: LearnPack, id: string): MidlandsCase | undefined {
  return pack.cases.find(c => c.id === id);
}

/** Subsection text for refs like "611(c)", or the whole rule. */
export function packExcerpt(pack: LearnPack, ref: string): string {
  const r = packRule(pack, ref);
  if (!r) return '';
  const sub = ref.match(/\(([a-z])\)/)?.[1];
  if (!sub) return r.text;
  const lines = r.text.split('\n');
  const start = lines.findIndex(l => new RegExp(`^\\s*\\(${sub}\\)\\s`).test(l));
  if (start < 0) return r.text;
  const next = lines.findIndex((l, i) => i > start && /^\s*\([a-z]\)\s+[A-Z[]/.test(l) && !/^\s*\([ivx]+\)/.test(l));
  return lines.slice(start, next < 0 ? undefined : next).join('\n');
}

export function packTopicsForRule(pack: LearnPack, num: string): TopicLesson[] {
  return pack.topics.filter(t => t.rules.some(r => baseRule(r) === num));
}

/** "Rule 4.13" in Utah is a Rule of Competition; say so where it helps. */
export function ruleLabel(pack: LearnPack, num: string): string {
  const r = packRule(pack, num);
  return r?.article === 'C' ? `Competition Rule ${num}` : `Rule ${num}`;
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

export function packSubject(pack: LearnPack, kind: 'topic' | 'rule', id: string): PracticeSubject | null {
  if (kind === 'topic') {
    const t = pack.topicById[id];
    if (!t) return null;
    return { kind, id, title: t.title, ruleRefs: t.rules, summary: t.summary, objectionIds: t.objectionIds };
  }
  const r = packRule(pack, id);
  const l = pack.lessonByRule[id];
  if (!r || !l) return null;
  return { kind, id, title: `${ruleLabel(pack, r.number)}: ${r.title}`, ruleRefs: [r.number], summary: l.summary, objectionIds: l.objectionIds ?? [] };
}
