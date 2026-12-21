import type { MidlandsRule, RuleCard } from '../midlandsRules.generated';
import type { OmittedNote } from '../types';

/**
 * Utah Simplified Mock Trial Rules of Evidence and the trial rules from the Utah Rules of Competition,
 * transcribed from the 2027 Utah Mock Trial competition materials (utahlawrelatededucation.org).
 * Wording is kept as published, including its typos (noted in the lessons). Only line breaks were cleaned up.
 */

export const UTAH_VERSION_NOTE = 'Utah Simplified Mock Trial Rules of Evidence and Rules of Competition, 2027 competition materials. Federal comparisons current as of December 2026.';

export const UTAH_ARTICLE_NAMES: Record<string, string> = {
  I: 'General Provisions', II: 'Judicial Notice', III: 'Presumptions', IV: 'Relevancy and Its Limits',
  V: 'Privileges', VI: 'Witnesses', VII: 'Opinions and Expert Testimony', VIII: 'Hearsay',
  IX: 'Authentication and Identification', X: 'Contents of Writings, Recordings and Photographs', XI: 'Other',
  C: 'Rules of Competition at trial',
};

const R = (number: string, article: string, title: string, text: string): MidlandsRule => ({ number, article, title, text, omitted: false });
const NA = (number: string, article: string): MidlandsRule => ({ number, article, title: 'Not applicable', text: '', omitted: true });

export const UTAH_RULES: MidlandsRule[] = [
  /* Article I */
  R('101', 'I', 'Scope', 'These Simplified Mock Trial Rules of Evidence govern the trial proceedings of the Mock Trial Program.'),
  R('102', 'I', 'Purpose and Construction', 'These Rules are intended to secure fairness in administration of the trials, eliminate unjust delay, and promote the laws of evidence so that the truth may be ascertained.'),

  /* Article II */
  R('201', 'II', 'Judicial Notice', 'The Court may judicially notice a fact that is not subject to reasonable dispute because it is a matter of mathematical or scientific certainty. For example, the Court could take judicial notice that 10 x 10 = 100 or that there are 5,280 feet in a mile.'),

  /* Article III */
  NA('301–302', 'III'),

  /* Article IV */
  R('401', 'IV', 'Definition of "Relevant Evidence"', 'Evidence is relevant if:\n(a) it has any tendency to make a fact more or less probable than it would be without the evidence; and\n(b) the fact matters in determining the action.'),
  R('402', 'IV', 'General Admissibility of Relevant Evidence', 'Relevant evidence is admissible, except as otherwise provided in these rules. Irrelevant evidence is not admissible.'),
  R('403', 'IV', 'Exclusion of Relevant Evidence for Prejudice, Confusion, or Waste of Time, or Other Reasons', 'The Court may exclude relevant evidence if its value in the trial is substantially outweighed by a danger of unfair prejudice, confusing the issues, misleading the finder of fact, wasting time, or needlessly presenting cumulative evidence.'),
  R('404', 'IV', 'Character Evidence; Crimes or Acts', [
    '(a) Character Evidence.',
    '  (1) Prohibited Uses. Evidence of a person\'s character or character trait is not admissible to prove that on a particular occasion the person acted in accordance with the character or trait.',
    '  (2) Prohibited Uses. Evidence of a person\'s character or character trait is not admissible to prove that on a particular occasion the person acted in accordance with the character or trait.',
    '  (3) Exception. A Defendant may offer evidence of the defendant\'s character trait, and the prosecution may introduce evidence to rebut that evidence. Exception for witnesses. Evidence of a witness\' character may be admitted under Rule 608.',
    '(b) Crimes, Wrongs, or Other Acts.',
    '  (1) Prohibited Uses. Evidence of a crime, wrong, or other act is not admissible to prove a person\'s character in order to show that on a particular occasion the person acted in accordance with the character.',
    '  (2) Permitted Uses. This evidence may be admissible for another purpose, such as proving motive, opportunity, intent, preparation, plan, knowledge, identity, absence of mistake, or lack of accident.',
  ].join('\n')),
  NA('405', 'IV'),
  R('406', 'IV', 'Habit; Routine Practice', 'Evidence of a person\'s habit or an organization\'s routine practice is not excluded by Rule 404(a).'),
  NA('407–415', 'IV'),

  /* Article V */
  R('501', 'V', 'General Rule', [
    '(a) The following communications, when made during circumstances which the parties had a reasonable expectation of privacy, are privileged, and the contents of the communications may not be compelled:',
    '  (1) Between a husband and a wife;',
    '  (2) Between a cleric and a parishioner;',
    '  (3) Between an attorney and her client; and',
    '  (4) Between a psychiatrist and a patient.',
    '(b) If any privileged communications are voluntarily disclosed, the witness may be cross-examined regarding the substance of the communication.',
  ].join('\n')),
  NA('502–510', 'V'),

  /* Article VI */
  R('601', 'VI', 'General Rule of Competency', 'Every person is competent to be a witness.'),
  R('602', 'VI', 'Need for Personal Knowledge', 'Unless the person is an expert witness and providing an option pursuant to Rule 703, a witness may not testify to a matter unless the witness has personal knowledge of the matter.'),
  NA('603–606', 'VI'),
  R('607', 'VI', 'Who May Impeach', '(i.e., show that a witness should not be believed)\nAny party, including the party who called the witness, may attack the witness\' credibility.'),
  R('608', 'VI', 'Impeachment Evidence', [
    '(a) A party may impeach the witness by eliciting evidence of:',
    '  (1) An opinion relating to the issue of the witness\' credibility (truth-telling ability).',
    '  (2) Convictions of crimes punishable by more than one year in prison, so long as the conviction occurred within the last 10 years or was related to a crime of dishonesty or a false statement.',
    '  (3) A prior inconsistent statement made in a statement in the proceeding.',
    '(b) Impeachment evidence may be introduced in the form of reputation, opinion, or reference to specific instances of conduct, but its admissibility is subject to the other Rules of Evidence. [New, but implied in our rules, and different from URE and FRE.]',
    '(c) The credibility of a witness may be attacked through evidence demonstrating the witness\' bias, motive, or interest to testify in the way the witness has testified.',
    '(d) Evidence of a witness\' religious beliefs or opinions is not admissible to attack or support the witness\' credibility.',
  ].join('\n')),
  R('609', 'VI', 'Impeachment by Evidence of a Criminal Conviction', 'Convictions of crimes punishable by more than one year in prison, so long as the conviction occurred within the last 10 years or was related to a crime of dishonesty or a false statement.'),
  R('610', 'VI', 'Religious Beliefs or Opinions', 'Evidence of a witness\' religious beliefs or opinions is not admissible to attack or support the witness\' credibility.'),
  R('611', 'VI', 'Mode and Order of Examining Witnesses and Presenting Evidence', [
    '(a) Control by Court. The Court may exercise control over the manner of examination, as provided by the Rules of the Competition. The Court shall not permit argumentative or unduly repetitive examinations, and all examination shall proceed in a question-and-answer format.',
    '(b) Scope of Examinations. Except as allowed by the Court, cross-examination may include the subject matter of direct testimony as well as any relevant facts or matters contained in the witness\' statement, including all reasonable inferences that can be drawn from those facts and matters. Redirect and recross examinations should be limited to the scope of the immediately preceding examination.',
    '(c) Leading Questions. Leading questions should not be used on direct or redirect examination except as otherwise necessary to develop the witness\' testimony. Ordinarily, the Court should allow leading questions on cross- and recross examination.',
  ].join('\n')),
  R('612', 'VI', 'Writing Used to Refresh Memory', 'If a witness is unable to recall a statement made in a previous writing, it may be provided to the witness while testifying. The previous written statement is not itself evidence and need not be entered into evidence, but the adverse party may cross-examine the witness on the material.'),
  NA('613', 'VI'),
  R('614', 'VI', 'Invention of Fact (Mock Trial only)', [
    '(a) On Direct Examination. In answering a question on direct examination, a witness may not provide a fact not in the witness\' statement and a fact which is likely to affect the outcome of the trial. The opposing party may object to such evidence.',
    '(b) On Cross-Examination. [NEW] If a witness is asked about information on cross-examination not contained in the witness\' statement, the answer must be consistent with the statement and may not materially affect the witness\' testimony or any substantive issue of the case.',
    '(c) If a witness testifies contrary to the witness\' statement, the examining Attorney may attempt to refresh the witness\' recollection, as provided by Rule 612, or impeach the witness, as provided by Rule 608.',
  ].join('\n')),

  /* Article VII */
  R('701', 'VII', 'Opinion Testimony by Lay Witness', 'If the witness is not testifying as an expert, the witness\' testimony in the form of an opinion is limited to one that is\n(a) rationally based on the perception of the witness;\n(b) helpful to a clear understanding of the witness\' testimony or the determination of a fact in issue; and\n(c) not based on specialized or technical knowledge.'),
  R('702', 'VII', 'Testimony by Experts', [
    '(a) A witness who is qualified as an expert by knowledge, skill, experience, training, or education may testify in the form of an opinion if:',
    '  (1) the expert\'s specialized knowledge will help the trier of fact to understand the evidence or to determine a fact in issue;',
    '  (2) the testimony is based on sufficient facts or data;',
    '  (3) the testimony is the product of reliable principles and methods; and',
    '  (4) the expert has reliably applied the principles and methods to the facts of the case.',
    '(b) An attorney shall not ask the Court to qualify an expert in any particular field prior to offering an expert opinion. However, the opposing party may object to any opinion provided by an expert if the expert, or the opinion, does not conform to subsection (a).',
  ].join('\n')),
  R('703', 'VII', 'Bases of Opinion Testimony by Experts', 'The expert need not rely upon admissible facts to formulate the expert\'s opinion.'),
  R('704', 'VII', 'Opinion on Ultimate Issue', 'Testimony from a witness about how the case is to be decided, including the guilt or innocence of a defendant, is not admissible. However, opinion or inference testimony otherwise admissible is not objectionable merely because it embraces an issue to be decided by the trier of fact.'),
  R('705', 'VII', 'Disclosing the Facts or Data Underlying an Expert\'s Opinion', 'The expert may, on cross-examination, be asked about the facts underlying the opinion.'),

  /* Article VIII */
  R('801', 'VIII', 'Definitions', [
    'The following definitions apply:',
    '(a) Statement. "Statement" means a person\'s oral assertion, written assertion, or nonverbal conduct if the person intended it as an assertion.',
    '(b) Declarant. "Declarant" means the person who made the statement.',
    '(c) Hearsay. "Hearsay" means a statement that:',
    '  (1) the declarant does not make while testifying at the current trial or hearing; and',
    '  (2) a party offers in evidence to prove the truth of the matter asserted in the statement.',
    '(d) Statements that are not hearsay. A statement that meets the following conditions is not hearsay:',
    '  (1) The prior statement of a declarant under oath or given in writing in the current proceeding.',
    '  (2) The statement of an opposing party (the Plaintiff in a civil case, or the Defendant in a criminal or civil case), or the party\'s agent or employee, if acting on behalf of the party.',
  ].join('\n')),
  R('802', 'VIII', 'Hearsay Rule', 'Hearsay is not admissible, except as provided by these rules.'),
  R('803', 'VIII', 'Hearsay Exceptions', [
    'The following are not excluded by rule against hearsay:',
    '(a) [Not applicable]',
    '(b) Excited utterance. A statement relating to a startling event or condition, made while the declarant was under the stress of excitement that it caused.',
    '(c) Then existing mental, emotional, or physical condition. A statement of the declarant\'s then-existing state of mind, or emotional, sensory, or physical condition, but not including a statement of memory or belief to prove the fact remembered.',
    '(d) Statements for purposes of medical diagnosis or treatment. A statement that is made for--and is reasonably pertinent to--medical diagnosis or treatment; and describes medical history, symptoms, or the causes of the symptoms.',
    '(e) [Not applicable]',
    '(f) Records of regularly conducted activity. A memorandum, or other record if made at or near the time by, or from information transmitted by, a person with knowledge, kept in the course of a regularly conducted activity of business.',
    '(g) [Not applicable]',
    '(h) Statements in Learned Treatises, Periodicals, or Pamphlets. A statement in a treatise, periodical, or pamphlet, if the statement is called to the attention of an expert witness on cross-examination, if the expert establishes the authority as reliable.',
    '(i) [Not applicable]',
    '(j) Judgment of previous conviction. Evidence of a judgment finding a person guilty of a crime, if properly used to impeach the witness.',
  ].join('\n')),
  R('804', 'VIII', 'Hearsay Exceptions; Declarant Unavailable', [
    '(b) The Exceptions. The following are not excluded by the hearsay rule if the declarant is unavailable as a witness.',
    '  (1) Former testimony. Testimony that: (A) was given as a witness at a trial, hearing, or lawful deposition, whether given during the current proceeding or a different one; and (B) is now offered against a party who had--or, in a civil case, whose predecessor in interest had--an opportunity and similar motive to develop it by direct, cross- or redirect examination.',
    '  (2) Statement under belief of imminent death. In a prosecution for Homicide or in a civil case, a statement that the declarant, while believing the declarant\'s death to be imminent, made about its cause or circumstances.',
    '  (3) Statement against interest. A statement that: (A) a reasonable person in the declarant\'s position would have made only if the person believed it to be true because, when made, it was so contrary to the declarant\'s proprietary or pecuniary interest or had so great a tendency to invalidate the declarant\'s claim against someone else or to expose the declarant to civil or criminal liability; and (B) is supported by corroborating circumstances that clearly indicate its trustworthiness, if it is offered in a criminal case as one that tends to expose the declarant to criminal liability.',
    '  (4) Statement of personal or family history. A statement about: (A) the declarant\'s own birth, adoption, marriage, divorce, legitimacy, relationship by blood, adoption or marriage, ancestry, or other similar fact of personal or family history, even though declarant had no way of acquiring personal knowledge about that fact; or (B) another person concerning any of these facts, as well as death, if the declarant was related to the person by blood, adoption, or marriage, or was so intimately associated with the person\'s family that the declarant\'s information is likely to be accurate.',
    '  (5) [Not Applicable]',
    '  (6) Statement Offered Against a Party That Wrongfully Caused the Declarant\'s Unavailability. A statement offered against a party that wrongfully caused--or acquiesced in wrongfully causing--the declarant\'s unavailability as a witness and did so intending that result.',
  ].join('\n')),
  R('805', 'VIII', 'Hearsay within Hearsay', 'Hearsay within hearsay is not excluded by the rule against hearsay if each party of the combined statements conforms with an exclusion or exception to the rule.'),
  NA('806–807', 'VIII'),

  /* Article IX */
  R('901', 'IX', 'Authentication and Identification', 'A witness is prohibited from denying the authenticity of any complete, unaltered, case material.'),
  NA('902–903', 'IX'),

  /* Article X */
  NA('1001–1002', 'X'),
  R('1003', 'X', 'Contents of Writing, Recordings and Photographs', 'A complete, unaltered duplicate writing, recording, or photograph is admissible to the same extent as an original.'),
  NA('1004–1008', 'X'),

  /* Article XI */
  NA('1101–1102', 'XI'),
  R('1103', 'XI', 'Title', 'These rules may be known and cited as the Utah Simplified Mock Trial Rules of Evidence.'),

  /* Rules of Competition that decide objections at trial */
  R('2.3', 'C', 'Witnesses Bound by Statements', 'Each witness is bound by the facts contained in their witness statement and/or any necessary documentation relevant to their testimony. Fair extrapolations may be allowed, provided reasonable inference may be made from the witness\' statement. If, in direct examination, an attorney asks a question that calls for extrapolated information pivotal to the facts at issue, the information is subject to objection under Rule 2.4, "unfair extrapolation." A witness is not bound by facts contained in other witness statements.'),
  R('2.4', 'C', 'Unfair Extrapolation/ Invention of Fact', [
    'Teams must use only the facts stated in the case or facts that can be reasonably inferred. A fair extrapolation is neutral. Unfair extrapolations involve a material fact that affects the merits of the case.',
    'Unfair extrapolations are best attacked through impeachment and closing arguments and are to be dealt with during the trial.',
    'Possible rulings by a judge include:',
    '  1. No extrapolation has occurred;',
    '  2. An unfair extrapolation has occurred;',
    '  3. The extrapolation was fair; or',
    '  4. The ruling is taken under advisement.',
    'The presiding judge\'s decision regarding extrapolations or evidentiary matters is final. When an attorney objects to extrapolation, the judge will rule in open court to clarify the course of further proceedings.',
  ].join('\n')),
  R('4.6', 'C', 'Objections During Opening Statement/ Closing Statement', 'No objections may be raised during opening statements or closing arguments.'),
  R('4.7', 'C', 'Motions Prohibited', 'Motions are prohibited with two exceptions: the motion to strike and the motion to admit evidence. The motion to strike evidence or testimony from the record will be allowed after an objection is sustained and evidence found on the record is deemed inadmissible by the court. Teams may move to admit exhibits at any stage during the trial. Judges will note all other motions as impermissible and consider them negatively against a team during scoring.'),
  R('4.13', 'C', 'Objections', [
    'Only the attorney examining a particular witness shall make objections to that witness\'s cross-examination, and the attorney who cross-examines a witness shall be the only one to make objections to that witness\'s direct examination.',
    'Teams are to use the Rules of Evidence for the Competition. Additionally, attorneys can make the following objections:',
    '  1. Argumentative Questions: An attorney shall not ask argumentative questions.',
    '  2. Lack of Foundation: Attorneys shall lay a proper foundation before moving the admission of evidence. After the exhibit has been offered into evidence, the exhibit may still be objected to on other grounds.',
    '  3. Assuming Facts Not in Evidence: Attorneys may not ask a question that assumes unproved facts. However, an expert witness may be asked a question based upon stated assumptions, the truth of which is reasonably supported by evidence (sometimes called a "hypothetical question").',
    '  4. Questions Calling for Narrative or General Answer: Questions must be stated so as to call for a specific answer. (Example of improper question: "Tell us what you know about this case.")',
    '  5. Non-Responsive Answer: A witness\' answer is objectionable if it fails to respond to the question asked.',
    '  6. Asked and Answered: Questions designed to elicit the same testimony or evidence previously presented in its entirety are improper if merely offered as a repetition of the same testimony or evidence from the same or similar source.',
    '  7. Leading: (applicable to direct examination only) (Rule 611c). A leading question is a question that suggests to the witness the answer desired by the examiner, often "yes" or "no." In mock trials, witnesses may generally not be asked leading questions by the attorney who calls them, except when the attorney asks questions on preliminary, non-substantive matters.',
    '  8. Narration: The questions must not be so broad that the witness must "narrate" to give an answer. Also, an attorney may object to improper narration if a witness continues outside the bounds of the original question.',
    '  9. Compound: Questions should be about one topic or fact only. Because the answers to compound questions are unclear and often only partially correct, particularly on cross-examination, compound questions are objectionable.',
    'Additional objections are allowed as available under the Mock Trial Rules of Evidence.',
  ].join('\n')),
  R('4.16', 'C', 'Scope of Examinations/ Redirect and Recross', 'The scope of cross-examination is open and not limited to the scope of direct examination. Redirect and recross examinations are permitted. The scope of redirect is limited to the scope of cross-examination, and the scope of recross is limited to the scope of redirect.'),
  R('4.19', 'C', 'Expert Witnesses', 'For a witness to provide expert testimony, proper foundation must be laid pursuant to Rule 702. The motion to tender a witness as an expert is not allowed.'),
];

/** What the skipped rule numbers do in federal court, for the "not applicable" pages. */
export const UTAH_OMITTED: Record<string, OmittedNote> = Object.fromEntries(([
  { rule: '301–302', federalTitle: 'Presumptions in Civil Cases', note: 'Federal Rules 301 and 302 say how presumptions shift the burden of producing evidence. Utah\'s simplified rules skip presumptions entirely. Any presumption that matters will be in the case packet\'s law or jury instructions.' },
  { rule: '405', federalTitle: 'Methods of Proving Character', note: 'In federal court (and in AMTA), Rule 405 says character is proved by reputation or opinion, with specific instances only on cross or when character is an element. Utah skips 405. Utah Rule 608(b) does let impeachment evidence come in as reputation, opinion, or specific instances, subject to the other rules.' },
  { rule: '407–415', federalTitle: 'Subsequent remedial measures, settlement offers, medical expenses, pleas, insurance, and sex-offense rules', note: 'These federal rules keep out repairs made after an accident (407), settlement talks (408), offers to pay medical bills (409), plea discussions (410), liability insurance (411), and govern sex-offense cases (412 to 415). Utah skips all of them. If one of those subjects comes up, argue relevance and Rule 403 instead.' },
  { rule: '502–510', federalTitle: 'Privilege details', note: 'Federal Rule 502 deals with waiver of attorney-client privilege, and federal courts otherwise develop privileges case by case under Rule 501. Utah lists exactly four privileges in its own Rule 501 and skips the rest.' },
  { rule: '603–606', federalTitle: 'Oath, interpreters, and judge or juror as witness', note: 'The federal rules require an oath (603), qualified interpreters (604), and bar the judge (605) and jurors (606) from testifying. None of these come up in a Utah mock trial round, so they are skipped.' },
  { rule: '613', federalTitle: 'Witness\'s Prior Statement', note: 'In federal court (and in AMTA), Rule 613 controls how you confront a witness with a prior inconsistent statement and when extrinsic proof of it is allowed. Utah skips 613. Impeachment by prior inconsistent statement comes in under Utah Rule 608(a)(3), using the procedure in the Handbook\'s guidelines (commit, credit, confront).' },
  { rule: '806–807', federalTitle: 'Attacking a declarant\'s credibility; residual exception', note: 'Federal Rule 806 lets you impeach someone whose hearsay statement came in, and Rule 807 is the catch-all exception for reliable hearsay. Utah has neither. If no listed Utah exception fits, the statement stays out.' },
  { rule: '902–903', federalTitle: 'Self-authenticating evidence; subscribing witnesses', note: 'Federal Rule 902 lists documents that need no authenticating witness (certified records, newspapers, business records with a certificate). Utah skips this because Utah Rule 901 already bars witnesses from denying that case materials are authentic.' },
  { rule: '1001–1002', federalTitle: 'Definitions; the "best evidence" rule', note: 'Federal Rule 1002 requires the original writing to prove its content, with exceptions. Utah skips it and keeps only Rule 1003: a complete, unaltered duplicate works as well as an original.' },
  { rule: '1004–1008', federalTitle: 'Other evidence of content; summaries', note: 'These federal rules cover when you can prove a document\'s content without the original, public records, summaries of voluminous records (1006), and the jury\'s role. Utah skips them.' },
  { rule: '1101–1102', federalTitle: 'Where the rules apply; amendments', note: 'Federal Rule 1101 lists the proceedings the rules apply to. Utah Rule 101 already says the simplified rules govern mock trial proceedings.' },
] as OmittedNote[]).map(n => [n.rule, n]));

/** Flashcards: each applicable rule, plus the subsections students cite. */
const card = (rule: string, sub: string | null, name: string, level = sub ? 1 : 0): RuleCard => ({
  id: `utah-${rule}${sub ?? ''}`, label: `Rule ${rule}${sub ?? ''}`, name, level, rule,
});

export const UTAH_CARDS: RuleCard[] = [
  card('101', null, 'Scope'),
  card('102', null, 'Purpose and Construction'),
  card('201', null, 'Judicial Notice (mathematical or scientific certainty)'),
  card('401', null, 'Definition of Relevant Evidence'),
  card('402', null, 'General Admissibility of Relevant Evidence'),
  card('403', null, 'Exclusion for Unfair Prejudice, Confusion, or Waste of Time'),
  card('404', null, 'Character Evidence; Crimes or Acts'),
  card('404', '(a)', 'Character Evidence: prohibited uses and exceptions'),
  card('404', '(b)', 'Crimes, Wrongs, or Other Acts'),
  card('406', null, 'Habit; Routine Practice'),
  card('501', null, 'Privileges (spouses, cleric, attorney, psychiatrist)'),
  card('601', null, 'General Rule of Competency'),
  card('602', null, 'Need for Personal Knowledge'),
  card('607', null, 'Who May Impeach'),
  card('608', null, 'Impeachment Evidence'),
  card('608', '(a)(3)', 'Impeachment by Prior Inconsistent Statement'),
  card('608', '(c)', 'Impeachment by Bias, Motive, or Interest'),
  card('609', null, 'Impeachment by Evidence of a Criminal Conviction'),
  card('610', null, 'Religious Beliefs or Opinions'),
  card('611', null, 'Mode and Order of Examining Witnesses'),
  card('611', '(a)', 'Control by Court (no argumentative or repetitive examination)'),
  card('611', '(b)', 'Scope of Examinations'),
  card('611', '(c)', 'Leading Questions'),
  card('612', null, 'Writing Used to Refresh Memory'),
  card('614', null, 'Invention of Fact (Mock Trial only)'),
  card('701', null, 'Opinion Testimony by Lay Witness'),
  card('702', null, 'Testimony by Experts'),
  card('702', '(b)', 'No Asking the Court to Qualify an Expert'),
  card('703', null, 'Bases of Opinion Testimony by Experts'),
  card('704', null, 'Opinion on Ultimate Issue'),
  card('705', null, 'Disclosing Facts Underlying an Expert\'s Opinion'),
  card('801', null, 'Hearsay Definitions'),
  card('801', '(d)(1)', 'Not Hearsay: Prior Statement Under Oath or in Writing in This Proceeding'),
  card('801', '(d)(2)', 'Not Hearsay: Statement of an Opposing Party'),
  card('802', null, 'Hearsay Rule'),
  card('803', null, 'Hearsay Exceptions'),
  card('803', '(b)', 'Excited Utterance'),
  card('803', '(c)', 'Then-Existing Mental, Emotional, or Physical Condition'),
  card('803', '(d)', 'Statements for Medical Diagnosis or Treatment'),
  card('803', '(f)', 'Records of Regularly Conducted Activity'),
  card('803', '(h)', 'Statements in Learned Treatises'),
  card('803', '(j)', 'Judgment of Previous Conviction'),
  card('804', null, 'Hearsay Exceptions; Declarant Unavailable'),
  card('804', '(b)(1)', 'Former Testimony'),
  card('804', '(b)(2)', 'Statement Under Belief of Imminent Death'),
  card('804', '(b)(3)', 'Statement Against Interest'),
  card('804', '(b)(4)', 'Statement of Personal or Family History'),
  card('804', '(b)(6)', 'Statement Against a Party That Wrongfully Caused Unavailability'),
  card('805', null, 'Hearsay within Hearsay'),
  card('901', null, 'Authentication (no denying case materials)'),
  card('1003', null, 'Duplicates of Writings, Recordings and Photographs'),
  card('1103', null, 'Title'),
];

/** The whole Utah rulebook as one text, for the AI coach and drill writer. */
export const UTAH_RULES_TEXT = [
  'UTAH SIMPLIFIED MOCK TRIAL RULES OF EVIDENCE (2027)',
  ...UTAH_RULES.filter(r => r.article !== 'C').map(r => r.omitted ? `Rules ${r.number}. [Not applicable]` : `Rule ${r.number}. ${r.title}\n${r.text}`),
  '',
  'UTAH MOCK TRIAL RULES OF COMPETITION (trial rules that govern objections)',
  ...UTAH_RULES.filter(r => r.article === 'C').map(r => `Rule ${r.number}. ${r.title}\n${r.text}`),
].join('\n\n');
