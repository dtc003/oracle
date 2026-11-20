import { Rule, Ruleset, RulesetType, ObjectionType, ExaminationType } from '../types';

/**
 * Rule texts are concise paraphrases for teaching. The Mock Trial set follows
 * the structure college mock trial uses (FRE-style numbering, simplified).
 */
const freRules: Rule[] = [
  { number: '401', title: 'Test for Relevant Evidence', text: 'Evidence is relevant if it has any tendency to make a fact of consequence more or less probable than it would be without the evidence.', commonObjections: ['Relevance'] },
  { number: '402', title: 'General Admissibility of Relevant Evidence', text: 'Relevant evidence is admissible unless a rule, statute, or the Constitution provides otherwise. Irrelevant evidence is not admissible.', commonObjections: ['Relevance'] },
  { number: '403', title: 'Excluding Relevant Evidence', text: 'The court may exclude relevant evidence if its probative value is substantially outweighed by a danger of unfair prejudice, confusing the issues, misleading the jury, undue delay, wasting time, or needlessly presenting cumulative evidence.', commonObjections: ['Unfair Prejudice'] },
  { number: '404', title: 'Character Evidence', text: "Evidence of a person's character or a character trait is not admissible to prove that on a particular occasion the person acted in accordance with that character. Evidence of other crimes, wrongs, or acts is not admissible to prove character in order to show action in conformity, but may be admissible for another purpose such as motive, intent, plan, knowledge, identity, or absence of mistake.", commonObjections: ['Improper Character Evidence'] },
  { number: '602', title: 'Need for Personal Knowledge', text: 'A witness may testify to a matter only if evidence is introduced sufficient to support a finding that the witness has personal knowledge of the matter.', commonObjections: ['Lack of Personal Knowledge', 'Speculation'] },
  { number: '611(a)', title: 'Mode and Order of Examining Witnesses', text: 'The court should exercise reasonable control over the mode and order of examining witnesses so as to make procedures effective for determining the truth, avoid wasting time, and protect witnesses from harassment or undue embarrassment. This is the basis for form objections: narrative, compound, argumentative, asked and answered, assumes facts, non-responsive.', commonObjections: ['Narrative', 'Compound', 'Argumentative', 'Asked and Answered', 'Assumes Facts Not in Evidence', 'Non-Responsive'] },
  { number: '611(b)', title: 'Scope of Cross-Examination', text: 'Cross-examination should not go beyond the subject matter of the direct examination and matters affecting the credibility of the witness.', commonObjections: ['Beyond the Scope'] },
  { number: '611(c)', title: 'Leading Questions', text: 'Leading questions should not be used on direct examination except as necessary to develop the testimony. Leading questions are ordinarily allowed on cross-examination and with a hostile or adverse witness.', commonObjections: ['Leading'] },
  { number: '701', title: 'Opinion Testimony by Lay Witnesses', text: "A lay witness's opinion is limited to one that is rationally based on the witness's perception, helpful to understanding the testimony or determining a fact in issue, and not based on scientific, technical, or specialized knowledge.", commonObjections: ['Improper Lay Opinion'] },
  { number: '801', title: 'Definitions: Hearsay', text: "Hearsay is a statement the declarant does not make while testifying at the current trial, offered to prove the truth of the matter asserted. A statement is not hearsay if it is offered for another purpose (effect on the listener, notice, verbal act) or is an opposing party's own statement.", commonObjections: ['Hearsay'] },
  { number: '802', title: 'The Rule Against Hearsay', text: 'Hearsay is not admissible unless a rule or statute provides otherwise.', commonObjections: ['Hearsay'] },
  { number: '803', title: 'Hearsay Exceptions', text: 'Not excluded by the hearsay rule: present sense impression, excited utterance, then-existing mental, emotional, or physical condition, statements for medical diagnosis or treatment, recorded recollection, business records, public records, and others.', commonObjections: ['Hearsay'] },
  { number: '901', title: 'Authenticating Evidence', text: 'The proponent must produce evidence sufficient to support a finding that the item is what the proponent claims it is.', commonObjections: ['Lack of Foundation'] },
  { number: '1002', title: 'Best Evidence Rule', text: 'An original writing, recording, or photograph is required in order to prove its content unless the rules provide otherwise.', commonObjections: ['Best Evidence'] },
];

const mockTrialRules: Rule[] = [
  ...freRules.map(r => ({ ...r })),
  { number: 'MT', title: 'Unfair Extrapolation', text: 'A witness may not invent material facts that are not contained in, and cannot reasonably be inferred from, the case materials. The remedy is usually impeachment, but an answer that creates a material new fact may be objected to.', commonObjections: ['Unfair Extrapolation'] },
];

export const OBJECTION_TYPES: ObjectionType[] = [
  { id: 'leading', name: 'Leading', target: 'QUESTION', directOnly: true, rule: { FRE: '611(c)', MOCK_TRIAL: '611(c)' }, description: 'On direct, the question suggests the desired answer (often a yes/no question that supplies the fact).' },
  { id: 'narrative', name: 'Calls for a Narrative', target: 'QUESTION', rule: { FRE: '611(a)', MOCK_TRIAL: '611(a)' }, description: 'The question invites the witness to tell a long open-ended story, so opposing counsel cannot anticipate and object to inadmissible content.' },
  { id: 'compound', name: 'Compound', target: 'QUESTION', rule: { FRE: '611(a)', MOCK_TRIAL: '611(a)' }, description: 'The question asks two or more questions at once, making the answer ambiguous.' },
  { id: 'argumentative', name: 'Argumentative', target: 'QUESTION', crossOnly: true, rule: { FRE: '611(a)', MOCK_TRIAL: '611(a)' }, description: 'The question argues with the witness or asks the witness to accept counsel’s conclusion rather than seeking facts.' },
  { id: 'asked_answered', name: 'Asked and Answered', target: 'QUESTION', rule: { FRE: '611(a)', MOCK_TRIAL: '611(a)' }, description: 'The question repeats one the witness has already answered in this examination.' },
  { id: 'assumes_facts', name: 'Assumes Facts Not in Evidence', target: 'QUESTION', rule: { FRE: '611(a)', MOCK_TRIAL: '611(a)' }, description: 'The question presumes a fact that has not been established by testimony.' },
  { id: 'speculation', name: 'Calls for Speculation', target: 'QUESTION', rule: { FRE: '602', MOCK_TRIAL: '602' }, description: 'The question asks the witness to guess about something outside their perception, such as what another person thought or what would have happened.' },
  { id: 'beyond_scope', name: 'Beyond the Scope', target: 'QUESTION', crossOnly: true, rule: { FRE: '611(b)', MOCK_TRIAL: '611(b)' }, description: 'The cross-examination question goes beyond the subjects covered on direct and is not about credibility.' },
  { id: 'relevance', name: 'Relevance', target: 'EITHER', rule: { FRE: '401/402', MOCK_TRIAL: '401/402' }, description: 'The question or answer does not make any fact of consequence more or less probable.' },
  { id: 'unfair_prejudice', name: 'Unfair Prejudice (403)', target: 'EITHER', rule: { FRE: '403', MOCK_TRIAL: '403' }, description: 'The evidence has some relevance but its probative value is substantially outweighed by unfair prejudice, confusion, or waste of time.' },
  { id: 'character', name: 'Improper Character Evidence', target: 'EITHER', rule: { FRE: '404', MOCK_TRIAL: '404' }, description: 'The evidence uses a person’s character or prior acts to suggest they acted the same way on this occasion.' },
  { id: 'hearsay', name: 'Hearsay', target: 'ANSWER', rule: { FRE: '801/802', MOCK_TRIAL: '801/802' }, description: 'The answer repeats an out-of-court statement offered for its truth, with no applicable exception or non-hearsay purpose.' },
  { id: 'personal_knowledge', name: 'Lack of Personal Knowledge', target: 'ANSWER', rule: { FRE: '602', MOCK_TRIAL: '602' }, description: 'The witness testifies about something they did not personally see, hear, or experience.' },
  { id: 'lay_opinion', name: 'Improper Lay Opinion', target: 'ANSWER', rule: { FRE: '701', MOCK_TRIAL: '701' }, description: 'A lay witness gives an opinion that needs specialized expertise or is not based on their own perception.' },
  { id: 'non_responsive', name: 'Non-Responsive', target: 'ANSWER', rule: { FRE: '611(a)', MOCK_TRIAL: '611(a)' }, description: 'The answer volunteers information beyond what the question asked. (Typically raised by the examining attorney, but taught here as a motion to strike.)' },
  { id: 'unfair_extrapolation', name: 'Unfair Extrapolation', target: 'ANSWER', rule: { FRE: '—', MOCK_TRIAL: 'MT' }, description: 'The witness invents a material fact that is not in, and cannot reasonably be inferred from, their statement or the case file.' },
];

export function getObjectionTypes(ruleset: RulesetType, examType: ExaminationType): ObjectionType[] {
  return OBJECTION_TYPES.filter(o => {
    if (o.id === 'unfair_extrapolation' && ruleset === 'FRE') return false;
    if (o.directOnly && examType !== 'DIRECT') return false;
    if (o.crossOnly && examType !== 'CROSS') return false;
    return true;
  });
}

export function getObjectionType(id: string): ObjectionType | undefined {
  return OBJECTION_TYPES.find(o => o.id === id);
}

const FRE_RULESET: Ruleset = {
  type: 'FRE',
  name: 'Federal Rules of Evidence',
  description: 'The Federal Rules of Evidence as used in federal court, including hearsay exceptions and character evidence.',
  rules: freRules,
};

const MOCK_TRIAL_RULESET: Ruleset = {
  type: 'MOCK_TRIAL',
  name: 'Mock Trial (Midlands)',
  description: 'College and high school mock trial evidence rules: FRE-style numbering plus mock-trial objections like unfair extrapolation.',
  rules: mockTrialRules,
};

const CUSTOM_RULESET: Ruleset = {
  type: 'CUSTOM',
  name: 'Your Rules',
  description: "Paste or upload your state's or competition's rules of evidence.",
  rules: [],
};

export function getRuleset(type: RulesetType): Ruleset {
  if (type === 'FRE') return FRE_RULESET;
  if (type === 'CUSTOM') return CUSTOM_RULESET;
  return MOCK_TRIAL_RULESET;
}

/** Rule label for an objection under a ruleset (custom rulesets fall back to FRE-style numbering). */
export function ruleLabel(o: ObjectionType, ruleset: RulesetType): string {
  return ruleset === 'FRE' ? o.rule.FRE : o.rule.MOCK_TRIAL;
}

export function getAllRulesets(): Ruleset[] {
  return [MOCK_TRIAL_RULESET, FRE_RULESET, CUSTOM_RULESET];
}

export function findRule(ruleNumber: string, rulesetType: RulesetType): Rule | undefined {
  return getRuleset(rulesetType).rules.find(rule => rule.number === ruleNumber);
}

export function getAllObjections(rulesetType: RulesetType): string[] {
  const objections = new Set<string>();
  getRuleset(rulesetType).rules.forEach(rule => rule.commonObjections.forEach(o => objections.add(o)));
  return Array.from(objections).sort();
}

export { FRE_RULESET, MOCK_TRIAL_RULESET };
