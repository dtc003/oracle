import { Rule, Ruleset, RulesetType, ObjectionType, ExaminationType } from '../types';

/**
 * Short summaries of the Midlands rules for UI and objection mapping.
 * The official text (src/content/amtaRules.ts) is what the AI is given.
 */
const amtaRules: Rule[] = [
  { number: '401', title: 'Test for Relevant Evidence', text: 'Evidence is relevant if it has any tendency to make a fact of consequence more or less probable than it would be without the evidence.', commonObjections: ['Relevance'] },
  { number: '402', title: 'General Admissibility of Relevant Evidence', text: 'Relevant evidence is admissible unless these rules provide otherwise. Irrelevant evidence is not admissible.', commonObjections: ['Relevance'] },
  { number: '403', title: 'Excluding Relevant Evidence', text: 'Relevant evidence may be excluded if its probative value is substantially outweighed by a danger of unfair prejudice, confusing the issues, misleading the jury, undue delay, wasting time, or needlessly presenting cumulative evidence.', commonObjections: ['Unfair Prejudice'] },
  { number: '404', title: 'Character Evidence; Other Acts', text: "Evidence of a person's character or trait is not admissible to prove action in conformity on a particular occasion, except a defendant's pertinent trait offered by the defendant (and rebuttal), a victim's pertinent trait in limited cases, and a witness's character for truthfulness under 607-609. Other crimes, wrongs, or acts are not admissible to prove character but may be admissible for another purpose such as motive, opportunity, intent, preparation, plan, knowledge, identity, or absence of mistake.", commonObjections: ['Improper Character Evidence'] },
  { number: '405', title: 'Methods of Proving Character', text: 'When character evidence is admissible, it may be proved by testimony about reputation or by opinion. On cross-examination, the court may allow inquiry into relevant specific instances of conduct. Specific instances may be proved on direct only when character is an essential element of a charge, claim, or defense.', commonObjections: ['Improper Method of Proving Character'] },
  { number: '602', title: 'Need for Personal Knowledge', text: 'A witness may testify to a matter only if evidence is introduced sufficient to support a finding that the witness has personal knowledge of the matter. This does not apply to expert opinion under Rule 703.', commonObjections: ['Lack of Personal Knowledge', 'Speculation'] },
  { number: '611(a)', title: 'Control by the Court', text: 'The court exercises reasonable control over the mode and order of examining witnesses to make procedures effective for determining the truth, avoid wasting time, and protect witnesses from harassment. This is the basis for form objections: narrative, compound, argumentative, asked and answered, assumes facts not in evidence, non-responsive.', commonObjections: ['Narrative', 'Compound', 'Argumentative', 'Asked and Answered', 'Assumes Facts Not in Evidence', 'Non-Responsive'] },
  { number: '611(b)', title: 'Scope of Examinations', text: 'The initial cross-examination is not limited to matters discussed on direct. Re-direct and re-cross may not go beyond the subject matter of the examination immediately preceding it and matters affecting credibility.', commonObjections: ['Beyond the Scope (redirect/recross only)'] },
  { number: '611(c)', title: 'Leading Questions', text: 'Leading questions should not be used on direct examination except as necessary to develop testimony. Leading questions are ordinarily permitted on cross-examination and when a party calls a hostile witness or an adverse party.', commonObjections: ['Leading'] },
  { number: '612', title: 'Writing Used to Refresh Memory', text: 'A witness may use any material provided by AMTA to refresh memory either during or prior to giving testimony.', commonObjections: ['Improper Refreshing'] },
  { number: '613', title: "Witness's Prior Statement", text: "A witness may be examined about a prior statement. Extrinsic evidence of a prior inconsistent statement is admissible only if the witness is given an opportunity to explain or deny it.", commonObjections: ['Improper Impeachment'] },
  { number: '701', title: 'Opinion Testimony by Lay Witnesses', text: "A lay witness's opinion is limited to one that is rationally based on the witness's perception, helpful to understanding the testimony or determining a fact in issue, and not based on scientific, technical, or other specialized knowledge.", commonObjections: ['Improper Lay Opinion'] },
  { number: '702', title: 'Testimony by Expert Witnesses', text: "A witness qualified as an expert by knowledge, skill, experience, training, or education may testify in the form of an opinion if the expert's specialized knowledge will help the trier of fact, the testimony is based on sufficient facts or data, is the product of reliable principles and methods, and the expert has reliably applied them to the facts. Opinions must stay within the witness's qualified field.", commonObjections: ['Improper Expert Opinion', 'Lack of Foundation'] },
  { number: '703', title: "Bases of an Expert's Opinion", text: 'An expert may base an opinion on facts or data the expert has been made aware of or personally observed, including inadmissible facts if experts in the field would reasonably rely on them. Inadmissible underlying facts are not disclosed to the jury merely because the expert relied on them.', commonObjections: ['Hearsay'] },
  { number: '801', title: 'Definitions: Hearsay', text: "Hearsay is a statement the declarant does not make while testifying at the current trial, offered to prove the truth of the matter asserted. A statement is not hearsay if offered for another purpose (effect on the listener, notice, verbal act) or if it is an opposing party's own statement offered against that party.", commonObjections: ['Hearsay'] },
  { number: '802', title: 'The Rule Against Hearsay', text: 'Hearsay is not admissible unless these rules provide otherwise.', commonObjections: ['Hearsay'] },
  { number: '803', title: 'Hearsay Exceptions', text: 'Not excluded by the hearsay rule: present sense impression, excited utterance, then-existing mental, emotional, or physical condition, statements for medical diagnosis or treatment, recorded recollection, records of a regularly conducted activity, public records, and others.', commonObjections: ['Hearsay'] },
  { number: '901', title: 'Authenticating Evidence', text: 'The proponent must produce evidence sufficient to support a finding that the item is what the proponent claims it is.', commonObjections: ['Lack of Foundation'] },
  { number: 'AMTA Rulebook', title: 'Unfair Extrapolation (competition rule, not in the Rules of Evidence)', text: 'A witness may not invent material facts that are not contained in, and cannot reasonably be inferred from, the case materials.', commonObjections: ['Unfair Extrapolation'] },
];

export const OBJECTION_TYPES: ObjectionType[] = [
  { id: 'leading', name: 'Leading', target: 'QUESTION', directOnly: true, rule: '611(c)', description: 'On direct, the question suggests the desired answer (often a yes/no question that supplies the fact).' },
  { id: 'narrative', name: 'Calls for a Narrative', target: 'QUESTION', rule: '611(a)', description: 'The question invites a long open-ended story, so opposing counsel cannot anticipate and object to inadmissible content.' },
  { id: 'compound', name: 'Compound', target: 'QUESTION', rule: '611(a)', description: 'The question asks two or more questions at once, making the answer ambiguous.' },
  { id: 'argumentative', name: 'Argumentative', target: 'QUESTION', crossOnly: true, rule: '611(a)', description: 'The question argues with the witness or asks the witness to accept counsel’s conclusion rather than seeking facts.' },
  { id: 'asked_answered', name: 'Asked and Answered', target: 'QUESTION', rule: '611(a)', description: 'The question repeats one the witness has already answered in this examination.' },
  { id: 'assumes_facts', name: 'Assumes Facts Not in Evidence', target: 'QUESTION', rule: '611(a)', description: 'The question presumes a fact that has not been established by testimony.' },
  { id: 'speculation', name: 'Calls for Speculation', target: 'QUESTION', rule: '602', description: 'The question asks the witness to guess about something outside their perception, such as what another person thought or what would have happened.' },
  { id: 'beyond_scope', name: 'Beyond the Scope', target: 'QUESTION', crossOnly: true, rule: '611(b)', description: 'The cross-examination question goes beyond the subjects covered on direct and is not about credibility.' },
  { id: 'lack_foundation', name: 'Lack of Foundation', target: 'QUESTION', rule: '602/901', description: 'The question asks about a document, opinion, or event before establishing how the witness knows it or that the item is authentic.' },
  { id: 'relevance', name: 'Relevance', target: 'EITHER', rule: '401/402', description: 'The question or answer does not make any fact of consequence more or less probable.' },
  { id: 'unfair_prejudice', name: 'Unfair Prejudice', target: 'EITHER', rule: '403', description: 'The evidence has some relevance but its probative value is substantially outweighed by unfair prejudice, confusion, or waste of time.' },
  { id: 'character', name: 'Improper Character Evidence', target: 'EITHER', rule: '404', description: 'The evidence uses a person’s character or prior acts to suggest they acted the same way on this occasion.' },
  { id: 'character_method', name: 'Improper Method of Proving Character', target: 'EITHER', rule: '405', description: 'On direct, a character witness recounts specific instances of conduct instead of reputation or opinion.' },
  { id: 'hearsay', name: 'Hearsay', target: 'ANSWER', rule: '801/802', description: 'The answer repeats an out-of-court statement offered for its truth, with no applicable exception or non-hearsay purpose.' },
  { id: 'personal_knowledge', name: 'Lack of Personal Knowledge', target: 'ANSWER', rule: '602', description: 'The witness testifies about something they did not personally see, hear, or experience.' },
  { id: 'lay_opinion', name: 'Improper Lay Opinion', target: 'ANSWER', rule: '701', description: 'A lay witness gives an opinion that needs specialized expertise or is not based on their own perception.' },
  { id: 'expert_opinion', name: 'Improper Expert Opinion', target: 'ANSWER', rule: '702', description: 'The opinion goes beyond the witness’s qualified field, lacks a reliable basis, or the witness was never qualified.' },
  { id: 'non_responsive', name: 'Non-Responsive', target: 'ANSWER', rule: '611(a)', description: 'The answer volunteers information beyond what the question asked (raised by the examining attorney; taught here as a motion to strike).' },
  { id: 'unfair_extrapolation', name: 'Unfair Extrapolation', target: 'ANSWER', rule: 'AMTA Rulebook', description: 'The witness invents a material fact that is not in, and cannot reasonably be inferred from, their statement or the case file.' },
];

export function getObjectionTypes(ruleset: RulesetType, examType: ExaminationType): ObjectionType[] {
  return OBJECTION_TYPES.filter(o => {
    // Midlands 611(b): the initial cross is NOT limited to the scope of direct.
    if (o.id === 'beyond_scope' && ruleset === 'AMTA') return false;
    if (o.directOnly && examType !== 'DIRECT') return false;
    if (o.crossOnly && examType !== 'CROSS') return false;
    return true;
  });
}

export function getObjectionType(id: string): ObjectionType | undefined {
  return OBJECTION_TYPES.find(o => o.id === id);
}

/** Rule label for an objection (custom rulesets map by concept; the model cites their numbering). */
export function ruleLabel(o: ObjectionType, _ruleset?: RulesetType): string {
  void _ruleset;
  return o.rule;
}

const AMTA_RULESET: Ruleset = {
  type: 'AMTA',
  name: 'AMTA Midlands Rules of Evidence',
  description: 'The official rules used in American Mock Trial Association competition (Sept. 15, 2025).',
  rules: amtaRules,
};

const CUSTOM_RULESET: Ruleset = {
  type: 'CUSTOM',
  name: 'Your competition rules',
  description: 'Upload the rules of evidence PDF for your state or circuit.',
  rules: [],
};

export function getRuleset(type: RulesetType): Ruleset {
  return type === 'CUSTOM' ? CUSTOM_RULESET : AMTA_RULESET;
}

export function getAllRulesets(): Ruleset[] {
  return [AMTA_RULESET, CUSTOM_RULESET];
}

export function findRule(ruleNumber: string, rulesetType: RulesetType): Rule | undefined {
  return getRuleset(rulesetType).rules.find(rule => rule.number === ruleNumber);
}

export function getAllObjections(rulesetType: RulesetType): string[] {
  const objections = new Set<string>();
  getRuleset(rulesetType).rules.forEach(rule => rule.commonObjections.forEach(o => objections.add(o)));
  return Array.from(objections).sort();
}

export { AMTA_RULESET };
