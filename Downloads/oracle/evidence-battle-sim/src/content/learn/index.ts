import { MIDLANDS_RULES, MidlandsRule, RULE_CARDS } from './midlandsRules.generated';
import { MIDLANDS_CASES, MidlandsCase } from './caseLaw.generated';
import { LESSON_BY_RULE, OMITTED_BY_RULE } from './lessons';
import { TOPICS, TOPIC_BY_ID } from './topics';
import { CaseRef, LessonExample, RuleLesson, TopicLesson } from './types';
import { AMTA_PACK, packCase, packExcerpt, packRule, packSubject, packTopicsForRule } from './packs';

export { MIDLANDS_RULES, RULE_CARDS, MIDLANDS_CASES, TOPICS, TOPIC_BY_ID, LESSON_BY_RULE, OMITTED_BY_RULE };
export type { MidlandsRule, MidlandsCase, RuleLesson, TopicLesson, LessonExample, CaseRef };
export * from './packs';

/* AMTA-only shortcuts, kept for existing callers. Learn screens use the pack-aware helpers in ./packs. */
export const ARTICLE_NAMES = AMTA_PACK.articleNames;
export const getRule = (num: string) => packRule(AMTA_PACK, num);
export const getCase = (id: string) => packCase(AMTA_PACK, id);
export const ruleExcerpt = (ref: string) => packExcerpt(AMTA_PACK, ref);
export const topicsForRule = (num: string) => packTopicsForRule(AMTA_PACK, num);
export const subjectFor = (kind: 'topic' | 'rule', id: string) => packSubject(AMTA_PACK, kind, id);
export const LEARN_VERSION_NOTE = AMTA_PACK.versionNote;
