import { OmittedNote, RuleLesson } from './types';

/**
 * One lesson per Midlands rule. DRAFT: pending coach review.
 * "Real courtrooms" notes compare to the Federal Rules of Evidence as of December 2026.
 */
export const RULE_LESSONS: RuleLesson[] = [
  /* ---------------- Article I ---------------- */
  {
    rule: '101', practice: false,
    summary: 'The rules govern Midlands courts. Outside organizations don\'t exist unless the case problem says so.',
    explanation: [
      'Rule 101 sets the scope and a few definitions (record, public office, and that "written material" includes electronic information). Its mock trial twist is in 101(a): no "bureaucratic organizations whose edicts govern conduct" exist in Midlands unless the case problem names them. A witness can\'t invoke OSHA rules, FDA guidance, or a national industry code unless it is in the packet.',
      'The comment confirms Midlands is in the United States and governed by the U.S. Constitution, which matters for constitutional arguments like the Confrontation Clause.',
    ],
    realWorld: ['Federal Rule 101 simply says the rules apply in federal courts and lists definitions. Real witnesses can refer to any real agency or regulation, subject to relevance and the other rules.'],
  },
  {
    rule: '102', practice: false,
    summary: 'Read the rules to make trials fair, efficient, and focused on finding the truth.',
    explanation: ['Rule 102 is the purpose clause. You rarely cite it alone, but it is a useful closer when arguing a close call: "Reading the rule this way serves 102\'s goal of ascertaining the truth."'],
    realWorld: ['Identical in substance to Federal Rule 102.'],
  },
  {
    rule: '103',
    summary: 'To preserve an objection you must make it on time and state the ground, unless it is obvious.',
    explanation: [
      'Rule 103(a) is why objections need a ground. A party can claim error in admitting evidence only by objecting or moving to strike at the right time, and stating the specific ground unless it was apparent from context. If evidence is excluded, the proponent preserves the issue with an offer of proof.',
      'In mock trial the practical lessons: object before the answer if you can, give a ground ("Objection, hearsay"), and if an answer slips in, move to strike. Rule 103(d) reminds the court to keep inadmissible evidence from being suggested to the jury.',
    ],
    sayIt: ['Objection, hearsay. Move to strike the answer.', 'Your Honor, may I make an offer of proof? The witness would testify that...'],
    examples: [
      { setup: 'An answer comes out before you can object.', a: '...and then the mechanic told me the brakes had been tampered with.', verdict: 'Objectionable', why: 'Object and move to strike under 103(a)(1)(A). Waiting until the next question can waive it.' },
    ],
    realWorld: ['Federal Rule 103 also includes 103(c), which lets the judge state on the record what was ruled and direct that an offer of proof be made in question-and-answer form. Midlands omits it, since mock trials have no appellate record.'],
  },
  {
    rule: '104',
    summary: 'The judge decides preliminary questions of admissibility and isn\'t bound by the rules while doing so. Conditional relevance needs enough proof for a jury to find the condition.',
    explanation: [
      'Rule 104(a): the judge decides whether a witness is qualified, a privilege exists, or evidence is admissible. In deciding, the judge may consider evidence that would itself be inadmissible (except privileged material).',
      'Rule 104(b): when evidence is relevant only if some fact is true (a letter matters only if the defendant wrote it), the proponent must offer proof sufficient to support a finding of that fact. The judge can admit it now on condition that proof comes later: "I\'ll connect it up, Your Honor."',
      'Rule 104(e): the opponent may still attack weight and credibility in front of the jury.',
    ],
    respond: ['"I\'ll connect it up through the next witness, Your Honor. We ask that it be admitted conditionally under 104(b)."'],
    realWorld: ['Federal Rule 104 also has (c), requiring hearings outside the jury\'s presence for confessions and when justice requires, and (d), protecting a criminal defendant who testifies on a preliminary question. Midlands omits both.'],
    caseLaw: [
      { id: 'zomerfeld2012', why: 'The court may rely on inadmissible evidence, such as hearsay or character evidence, to decide a preliminary question, without making that evidence admissible.' },
      { id: 'jung2015', why: 'Custodial documents such as clerk certifications can be considered under 104(a) without being admitted themselves.' },
    ],
    topics: ['foundation'],
  },
  {
    rule: '106',
    summary: 'If one side introduces part of a statement, the other side can require the rest that in fairness should be heard, even over a hearsay objection.',
    explanation: [
      'Rule 106 is the rule of completeness. It stops a party from quoting a statement out of context: "I would have hit him" when the full sentence was "If he hadn\'t apologized, I would have hit him."',
      'The Midlands comment sets competition procedure. You may object immediately to require omitted words or clauses of the same sentence. If whole additional sentences ought to be considered, you introduce them during your own later examination. Not objecting doesn\'t waive the right. And it applies only to material in the case packet.',
    ],
    sayIt: ['Objection, Rule 106, completeness. Counsel omitted the first half of the sentence: "If he hadn\'t apologized." In fairness it should be read now.'],
    examples: [
      { setup: 'Cross of defendant. Counsel reads from his statement.', q: 'In your statement you wrote, "I would have hit him," correct?', verdict: 'Objectionable', why: 'Under 106 and the Midlands comment, the opponent can require the omitted clause of the same sentence immediately.' },
    ],
    realWorld: ['Federal Rule 106 was amended in December 2023 to cover oral as well as written statements and to allow completion over a hearsay objection. Midlands uses the same core text. In federal court the completing part comes in "at that time." The Midlands comment pushes additional sentences to your own later exam, a competition-specific timing rule.'],
  },
  {
    rule: '107',
    summary: 'Charts, diagrams, and other illustrative aids can be shown to help the jury understand, if their usefulness isn\'t substantially outweighed by unfair prejudice or confusion.',
    explanation: [
      'An illustrative aid (a timeline, diagram, or demonstrative chart) is not itself evidence. It helps the jury understand evidence or argument. Rule 107(a) uses a 403-style balance. Rule 107(d) sends summaries of voluminous admitted evidence to Rule 1006.',
      'In mock trial, check the competition rules on demonstratives too. An aid that adds facts not in the record or distorts scale is a 107 and 403 problem.',
    ],
    sayIt: ['Objection, Rule 107. The diagram isn\'t to scale and makes the distance look half as long as the testimony established. It will mislead the jury.'],
    realWorld: ['Federal Rule 107 took effect December 1, 2024. Its (b) says aids aren\'t evidence and don\'t go to the jury room unless all parties consent or the court orders it, and (c) requires the aid to be entered into the record. Midlands omits both.'],
  },

  /* ---------------- Article II–III ---------------- */
  {
    rule: '201',
    summary: 'A judge can accept indisputable facts, like that July 4 2025 was a Friday, without proof, if a party requests it with the necessary information.',
    explanation: [
      'Judicial notice covers adjudicative facts not subject to reasonable dispute, because they are generally known in Midlands or can be readily determined from unquestionable sources (calendars, maps, scientific constants). Parties have a right to be heard on it.',
      'In Midlands the court must take notice if a party requests it and supplies the information, but 201(c)(1), allowing the court to notice facts on its own, is omitted. In a civil case the jury must accept the fact; in a criminal case the jury may or may not.',
    ],
    sayIt: ['Your Honor, we ask the court to take judicial notice under Rule 201 that sunset in Midlands City on October 12 was at 6:41 p.m., as shown in the almanac in the case materials.'],
    realWorld: ['Federal Rule 201(c)(1) lets a judge take notice without a request. Midlands omits that, so the party must ask.'],
  },
  {
    rule: '301', practice: false,
    summary: 'In civil cases a presumption shifts the burden of producing evidence, not the burden of persuasion.',
    explanation: ['When a presumption applies (for example, a properly mailed letter is presumed received), the party against whom it runs must produce some evidence to rebut it. But the burden of persuasion stays where it started. Presumptions come from statutes or case law, so check the case materials.'],
    realWorld: ['Matches Federal Rule 301. Federal Rule 302 (state law governs presumptions in certain civil cases) is omitted in Midlands.'],
  },

  /* ---------------- Article IV ---------------- */
  {
    rule: '401',
    summary: 'Evidence is relevant if it makes a fact of consequence even slightly more or less probable.',
    explanation: ['See the Relevance core lesson for the full treatment. The two-part test: any tendency to make a fact more or less probable, and the fact is of consequence to the action.'],
    topics: ['relevance'], objectionIds: ['relevance'],
    caseLaw: [{ id: 'thomas2001', why: 'Facts framed by the pleadings remain relevant at trial.' }, { id: 'herrera2005', why: 'An admitted fact is not irrelevant merely because it is undisputed.' }],
  },
  {
    rule: '402',
    summary: 'Relevant evidence is admissible unless another rule excludes it. Irrelevant evidence never is. In Midlands, relevance is limited to the case materials.',
    explanation: [
      'Rule 402 turns the 401 test into the admission rule. The Midlands comment adds that relevant evidence is limited to information in, or reasonably inferred from, the case materials, pointing to the AMTA Rulebook\'s unfair extrapolation rule.',
      'Unfair extrapolation is a competition objection: a witness invents a material fact not in, and not reasonably inferable from, their materials. The AMTA Rulebook, not the Rules of Evidence, governs it, and witnesses may give reasonable inferences consistent with their statements.',
    ],
    sayIt: ['Objection, unfair extrapolation. Nothing in Mr. Ruiz\'s affidavit says he saw a second car. That\'s a material fact not in the materials.'],
    topics: ['relevance'], objectionIds: ['relevance', 'unfair_extrapolation'],
    realWorld: ['Federal Rule 402 also lists federal statutes as a source of exclusion. Real witnesses are not limited to a packet, so unfair extrapolation has no real-world equivalent; the closest is impeaching a witness for adding details not in a prior statement.'],
  },
  {
    rule: '403',
    summary: 'The judge may exclude relevant evidence if its value is substantially outweighed by unfair prejudice, confusion, misleading the jury, delay, wasted time, or cumulativeness.',
    explanation: ['See the Unfair Prejudice core lesson. Remember the two key words: unfair, and substantially.'],
    topics: ['prejudice'], objectionIds: ['unfair_prejudice'],
    caseLaw: [{ id: 'karan2004', why: 'Judges should apply 403 vigilantly in a liability-only phase.' }],
  },
  {
    rule: '404',
    summary: 'No using character or past acts to show someone acted in character this time, with narrow exceptions and a broad door for non-character purposes.',
    explanation: ['See the Character Evidence core lesson. 404(a) covers character traits; 404(b) covers other crimes, wrongs, or acts. Know the Midlands notice requirements in 404(a)(2) and 404(b)(3).'],
    topics: ['character'], objectionIds: ['character'],
  },
  {
    rule: '405',
    summary: 'Prove admissible character by reputation or opinion. Specific acts only on cross of a character witness, or when character is an element.',
    explanation: ['See the Character Evidence core lesson. The most common mock trial error is a character witness on direct telling a story about a specific act.'],
    topics: ['character'], objectionIds: ['character_method'],
  },
  {
    rule: '406',
    summary: 'A person\'s habit or an organization\'s routine practice can show they acted the same way on the occasion in question.',
    explanation: [
      'Habit is not character. Character is a general trait ("careful"). Habit is a specific, semi-automatic response to a repeated situation ("he always locks the front door and checks it twice before leaving for work"). Habit is admissible to prove conduct; character generally isn\'t.',
      'To lay a habit foundation: frequency, regularity, and specificity. How many times has the witness seen it? Over what period? Is it the same response to the same situation each time? Corroboration and eyewitnesses aren\'t required.',
    ],
    examples: [
      { setup: 'Negligence. Coworker on direct for the defendant.', q: 'How did Ms. Grant usually close the store?', a: 'For three years, every night I worked with her, she turned off the fryers first and checked each dial before she left. I must have seen it two hundred times.', verdict: 'Proper', why: 'Specific, regular, frequently observed: a habit under 406.' },
      { setup: 'Same coworker.', q: 'Is Ms. Grant a careful person?', a: 'Very careful.', verdict: 'Objectionable', why: 'That\'s a character trait offered to show she acted carefully that night: 404(a)(1), not 406.' },
    ],
    respond: ['"It\'s habit, not character, Your Honor. She\'s describing a specific routine she saw hundreds of times. Rule 406."'],
    realWorld: ['Identical to Federal Rule 406. Real courts disagree on how many instances make a habit; there is no fixed number.'],
  },
  {
    rule: '407',
    summary: 'Repairs or safety changes made after an accident can\'t prove negligence or a defect, but can be used for other purposes like ownership, control, feasibility (if disputed), or impeachment.',
    explanation: [
      'The policy: we want people to fix hazards without that fix being used against them. So "the store put up a handrail after the fall" can\'t prove the stairs were unsafe before.',
      'The exceptions are real. If the defendant disputes that it controlled the stairs, the later repair shows control. If the defendant claims a handrail wasn\'t feasible, the later installation rebuts it. If the manager testifies the stairs were perfectly safe, the change can impeach.',
    ],
    sayIt: ['Objection, Rule 407. The new warning label was added after the accident and is offered to prove the old label was inadequate.'],
    respond: ['"Not to prove negligence, Your Honor. The defendant has disputed that it controlled the property; the repair shows control. Rule 407 permits it."'],
    examples: [
      { setup: 'Slip and fall. Plaintiff on direct.', q: 'What did you notice when you went back to the store a week later?', a: 'They\'d put non-slip mats all along that aisle.', verdict: 'Objectionable', why: 'A subsequent remedial measure offered to imply the floor was dangerous before.' },
    ],
    realWorld: ['Identical to Federal Rule 407. In real product liability cases, some state courts allow subsequent remedial measures more freely than federal court does.'],
  },
  {
    rule: '408',
    summary: 'Settlement offers and statements made in settlement negotiations can\'t prove or disprove the claim or its amount, or impeach by inconsistency.',
    explanation: [
      'Compromise offers are kept out so parties feel free to negotiate. This covers offering or accepting something to settle a disputed claim, and the statements and conduct during negotiations (with a narrow criminal case exception for negotiations with a public regulatory office).',
      'Other purposes are allowed: showing a witness\'s bias (a witness who settled with the plaintiff and now testifies for them), negating a claim of undue delay, or proving obstruction.',
      'Watch the threshold: there must be a disputed claim. A plain business conversation before any dispute isn\'t covered.',
    ],
    sayIt: ['Objection, Rule 408. Counsel is offering the defendant\'s offer to pay $10,000 to settle as evidence of liability.'],
    examples: [
      { setup: 'Contract dispute. Plaintiff on direct.', q: 'What did the defendant say when you met to try to resolve the dispute?', a: 'He said, "Look, I know the shipment was late. I\'ll give you five thousand to drop it."', verdict: 'Objectionable', why: 'Both the offer and the admission about lateness were made in compromise negotiations over a disputed claim.' },
    ],
    realWorld: ['Matches Federal Rule 408.'],
  },
  {
    rule: '409',
    summary: 'Offering or paying someone\'s medical bills can\'t prove liability for the injury.',
    explanation: ['Unlike 408, there needn\'t be a dispute, and only the offer or payment is protected. Statements made alongside it ("I\'ll pay your bills; I should have been watching") are not protected by 409 and may come in as party statements.'],
    examples: [
      { setup: 'Dog bite. Plaintiff on direct.', q: 'What did the defendant say at the hospital?', a: 'She said, "I\'ll cover the hospital bill. I knew Max was aggressive."', verdict: 'Close call', why: 'The offer to pay is excluded by 409, but "I knew Max was aggressive" is a party statement that 409 doesn\'t protect. The fix is to redact the offer and keep the admission.' },
    ],
    realWorld: ['Identical to Federal Rule 409.'],
  },
  {
    rule: '410',
    summary: 'Withdrawn guilty pleas, no-contest pleas, and statements made in plea discussions with a prosecutor can\'t be used against the defendant.',
    explanation: ['This encourages plea negotiations. It protects the defendant only, and only statements made to the prosecuting authority\'s attorney (not to police, unless acting for the prosecutor). Exceptions in 410(b) cover completeness and perjury prosecutions.'],
    realWorld: ['Federal Rule 410(a)(3) also protects statements made during plea proceedings in court (Federal Criminal Rule 11). Midlands omits it.'],
  },
  {
    rule: '411',
    summary: 'Whether someone had liability insurance can\'t prove they acted negligently, but may show bias, agency, ownership, or control.',
    explanation: [
      'Jurors may assume an insured defendant can pay or an uninsured one was careless. Rule 411 keeps insurance out on fault. It comes in for other purposes: a witness who works for the defendant\'s insurer may be biased, or a policy may show who owned or controlled a vehicle.',
    ],
    sayIt: ['Objection, Rule 411. Whether the defendant had insurance has nothing to do with fault.'],
    realWorld: ['Identical to Federal Rule 411.'],
  },

  /* ---------------- Article V–VI ---------------- */
  {
    rule: '501',
    summary: 'Only privileges recognized by a Midlands statute or Midlands case law apply.',
    explanation: ['Common privileges such as attorney-client, spousal, doctor-patient, or Fifth Amendment arguments apply in Midlands only if a Midlands statute or case provided in the materials recognizes them (the Fifth Amendment comes through the Constitution, per Rule 101\'s comment). If the packet is silent, don\'t assume a privilege exists.'],
    realWorld: ['Federal Rule 501 has courts apply common law privileges "in light of reason and experience," or state privilege law in civil cases governed by state law. Federal Rule 502 (waiver of attorney-client privilege by disclosure) is omitted in Midlands.'],
  },
  {
    rule: '601', practice: false,
    summary: 'Everyone is competent to be a witness unless a rule says otherwise.',
    explanation: ['There are no categorical bars based on age, interest, or mental condition. Problems with perception or memory go to weight, tested on cross, or to personal knowledge under 602.'],
    realWorld: ['Federal Rule 601 adds that state law governs competency in civil cases where state law supplies the rule of decision.'],
  },
  {
    rule: '602',
    summary: 'A witness can testify only about things they personally perceived, unless they are an expert giving an opinion.',
    explanation: ['See the Speculation and Lack of Foundation core lessons. Evidence of personal knowledge can come from the witness\'s own testimony ("I was standing at the corner").'],
    topics: ['speculation', 'foundation'], objectionIds: ['personal_knowledge', 'speculation'],
  },
  {
    rule: '603', practice: false,
    summary: 'In Midlands, every witness is presumed to have been sworn in.',
    explanation: ['No oath is administered in a round. You cannot object that a witness wasn\'t sworn, and prior statements in the packet labeled as sworn are treated as such.'],
    realWorld: ['Federal Rule 603 requires an actual oath or affirmation before testifying.'],
  },
  {
    rule: '605', practice: false,
    summary: 'The presiding judge cannot testify as a witness at the trial.',
    explanation: ['No objection is needed to preserve the issue. In mock trial, this also means you cannot ask the judge to confirm facts from their own experience.'],
    realWorld: ['Identical to Federal Rule 605.'],
  },
  {
    rule: '607',
    summary: 'Any party can attack any witness\'s credibility, including the party that called the witness.',
    explanation: ['You may impeach your own witness. The old "voucher" rule, that you vouch for whoever you call, is gone. Methods include bias, prior inconsistent statements (613), character for untruthfulness (608), convictions (609), and limits on perception or memory.'],
    realWorld: ['Identical to Federal Rule 607. Many real courts won\'t let a party call a witness just to impeach them with otherwise inadmissible hearsay; mock judges may apply the same instinct.'],
  },
  {
    rule: '608',
    summary: 'A witness\'s truthfulness can be attacked with reputation or opinion evidence, and specific instances of untruthfulness can be asked about on cross, but not proved with extrinsic evidence.',
    explanation: [
      '608(a): reputation or opinion about a witness\'s character for truthfulness. Evidence of truthful character comes in only after it has been attacked. The Midlands comment requires written notice at the Captains\' Meeting when the defense attacks a plaintiff or prosecution witness\'s truthfulness this way.',
      '608(b): on cross, the court may allow questions about specific acts that are probative of untruthfulness (lying on a job application, filing a false insurance claim). But you\'re stuck with the answer: no extrinsic evidence, such as another witness or a document, to prove the act. Convictions are handled by 609 instead.',
    ],
    sayIt: ['Objection, Rule 608(b). Counsel is trying to prove the prior lie with extrinsic evidence.', 'Objection, 608(a). The witness\'s truthfulness hasn\'t been attacked, so evidence of truthful character isn\'t permitted yet.'],
    examples: [
      { setup: 'Cross of plaintiff.', q: 'You listed a college degree on your résumé that you never earned, didn\'t you?', verdict: 'Proper', why: 'A specific instance probative of untruthfulness, asked on cross (608(b)), assuming a good-faith basis in the case materials.' },
      { setup: 'Same case. Defense calls the plaintiff\'s former employer.', q: 'Did the plaintiff lie on his résumé?', verdict: 'Objectionable', why: 'Extrinsic evidence of a specific instance to attack truthfulness is barred by 608(b).' },
    ],
    topics: ['character'],
    realWorld: ['Federal Rule 608 matches the text, without the notice comment. Captains\' Meeting notice exists because mock trial has no rebuttal witnesses.'],
  },
  {
    rule: '609',
    summary: 'Some criminal convictions can be used to attack a witness\'s truthfulness: felonies (with balancing) and any crime involving dishonesty (automatically).',
    explanation: [
      '609(a)(1): crimes punishable by more than a year. For an ordinary witness, admit subject to 403. For a criminal defendant, admit only if probative value outweighs prejudice to the defendant, a stricter test.',
      '609(a)(2): any crime whose elements required proving a dishonest act or false statement (fraud, perjury, embezzlement) must be admitted, no balancing.',
      '609(b): if more than 10 years have passed since conviction or release, whichever is later, probative value must substantially outweigh prejudice and written notice is required. 609(c) to (e) cover pardons, juvenile adjudications, and pending appeals.',
      'Typical impeachment is short: the crime, the date, the sentence. Details of the crime usually stay out.',
    ],
    sayIt: ['Objection, Rule 609(b). The conviction is more than ten years old and no notice was given.'],
    examples: [
      { setup: 'Cross of a prosecution witness in a burglary case.', q: 'In 2021 you were convicted of insurance fraud?', verdict: 'Proper', why: 'Fraud involves a dishonest act, so 609(a)(2) requires admission, no balancing.' },
      { setup: 'Cross of the criminal defendant.', q: 'You were convicted of felony assault in 2020?', verdict: 'Close call', why: 'A felony, but for a defendant it comes in only if probative value outweighs prejudice (609(a)(1)(B)). Assault says little about truthfulness and risks a propensity inference.' },
    ],
    topics: ['character'],
    realWorld: ['Matches Federal Rule 609, with one wording difference: the federal 609(a)(2) applies when the court can "readily" determine that the crime required a dishonest act or false statement.'],
  },
  {
    rule: '610',
    summary: 'A witness\'s religious beliefs can\'t be used to attack or support their credibility.',
    explanation: ['"As a devout churchgoer, would you ever lie?" is out. Religious affiliation may still be relevant for other purposes, such as bias when a party and witness belong to the same small congregation.'],
    realWorld: ['Identical to Federal Rule 610.'],
  },
  {
    rule: '611',
    summary: 'The court controls how witnesses are questioned. In Midlands, the initial cross isn\'t limited to the scope of direct. Leading is for cross, not direct.',
    explanation: [
      '611(a) is the source of the form objections: narrative, compound, argumentative, asked and answered, assumes facts not in evidence, badgering, and non-responsive. Each protects truth-finding, time, or witnesses.',
      '611(b) is a big Midlands difference. The initial cross is NOT limited to subjects covered on direct. Redirect and recross are limited to the subject matter of the examination right before and to credibility. "Beyond the scope" is a redirect and recross objection only.',
      '611(c): leading questions on direct only as necessary to develop testimony; ordinarily allowed on cross and with hostile or adverse witnesses. See the Leading core lesson.',
    ],
    sayIt: [
      'Objection, compound. Counsel asked two questions at once.',
      'Objection, calls for a narrative, 611(a). "Tell us everything that happened that day."',
      'Objection, assumes facts not in evidence. No one has testified that the door was locked.',
      'Objection, asked and answered.',
      'Objection, beyond the scope of redirect, Rule 611(b).',
    ],
    examples: [
      { setup: 'Direct of eyewitness.', q: 'Where were you and what did you see?', verdict: 'Objectionable', why: 'Compound. Two questions; the answer will be ambiguous.' },
      { setup: 'Initial cross of an expert, about a topic not covered on direct.', q: 'You\'ve also consulted for the defendant\'s parent company?', verdict: 'Proper', why: 'Midlands 611(b): the initial cross isn\'t limited to the scope of direct, and this goes to bias anyway.' },
      { setup: 'Recross, about a topic that wasn\'t raised on redirect.', q: 'Let\'s go back to the lab\'s accreditation.', verdict: 'Objectionable', why: 'Recross can\'t go beyond the redirect, unless it\'s about credibility.' },
    ],
    topics: ['leading', 'argumentative'], objectionIds: ['narrative', 'compound', 'argumentative', 'asked_answered', 'assumes_facts', 'leading', 'non_responsive'],
    realWorld: [
      'Federal Rule 611(b) limits cross to the subject matter of direct and credibility, though the court may allow more "as if on direct." Most U.S. jurisdictions follow that; a minority (like Midlands) allow wide-open cross. Students who learn the federal rule elsewhere often object "beyond the scope" on cross in Midlands and lose.',
      'Non-responsive answers: in many real courts, only the examining attorney can move to strike a non-responsive answer, because it\'s their question. Others treat a volunteered, inadmissible answer as fair game for either side. Mock judges vary.',
    ],
  },
  {
    rule: '612',
    summary: 'A witness may use any AMTA-provided material to refresh their memory, during or before testimony.',
    explanation: [
      'Refreshing recollection: when a witness forgets, show them something to jog memory, take it back, and let them testify from refreshed memory. The document isn\'t read aloud or offered.',
      'Typical steps: the witness says they don\'t remember; ask if anything would help; show the document (marked, shown to opposing counsel); ask them to read it silently; take it back; ask if their memory is refreshed; re-ask the question.',
      'If memory isn\'t refreshed, consider recorded recollection under 803(5), which has different requirements.',
    ],
    examples: [
      { setup: 'Direct. Witness forgets the time.', q: 'Would anything help you remember? ... Please read paragraph 4 to yourself. ... Does that refresh your memory? What time did you leave?', verdict: 'Proper', why: 'Textbook refreshing under 612.' },
      { setup: 'Same, but counsel says:', q: 'Please read paragraph 4 out loud to the jury.', verdict: 'Objectionable', why: 'Reading it aloud puts the statement\'s content in evidence. That\'s hearsay unless 803(5) or another rule applies.' },
    ],
    realWorld: ['Federal Rule 612 covers any writing, and gives the adverse party the right to have it produced, inspect it, cross-examine about it, and introduce relevant parts. Midlands limits it to AMTA materials and drops the adverse party procedure.'],
  },
  {
    rule: '613',
    summary: 'You can question a witness about their prior statement without showing it first. Extrinsic proof of a prior inconsistent statement needs a chance to explain or deny it first.',
    explanation: [
      'This is the impeachment rule. The classic sequence: commit the witness to today\'s testimony, credit the prior statement (when, where, signed, sworn), confront with the exact words. If the witness admits making it, you\'re done. If they deny it, 613(b) lets you prove it with extrinsic evidence, but only after the witness had a chance to explain or deny.',
      'Unless the statement also fits 801(d)(1)(A) (sworn prior inconsistent statement) or is a party\'s statement, it\'s used to attack credibility, not as proof of what it says.',
    ],
    sayIt: ['Objection, Rule 613(b). Counsel is offering the letter without giving the witness a chance to explain or deny it.', 'Counsel, may I see the statement? Rule 613(a).'],
    realWorld: ['Federal Rule 613(b) was amended in December 2024 to require the chance to explain or deny before extrinsic evidence comes in. Midlands now matches.', 'As of December 1, 2026, federal courts may also use any prior inconsistent statement for its truth (Federal Rule 801(d)(1)(A)). In Midlands, that still requires a sworn statement made at a proceeding or deposition.'],
  },
  {
    rule: '614', practice: false,
    summary: 'In Midlands, the judge may not call or question witnesses.',
    explanation: ['Mock judges must not question witnesses. If a judge asks a question, the attorneys should not treat the answer as part of the record of their examination.'],
    realWorld: ['Federal Rule 614 allows judges to call and question witnesses, and parties may object.'],
  },
  {
    rule: '615', practice: false,
    summary: 'At a party\'s request, witnesses are constructively excluded so their testimony can\'t be shaped by others\'.',
    explanation: ['Student witnesses stay in the room, but the rule treats them as if they had not heard other testimony. A witness can\'t say "As Officer Lee just told you..." when invoked. Parties who are natural persons and designated party representatives can\'t be excluded.'],
    sayIt: ['Objection, Your Honor. The rule on witnesses was invoked, and the witness is responding to another witness\'s testimony. Rule 615.'],
    realWorld: ['Federal Rule 615 physically excludes witnesses, and since December 2023 lets courts also bar access to trial testimony. It also protects a person essential to presenting a party\'s claim, which Midlands omits.'],
  },

  /* ---------------- Article VII ---------------- */
  {
    rule: '701',
    summary: 'Lay opinions must be based on the witness\'s perception, helpful, and not based on specialized knowledge.',
    explanation: ['See the Improper Opinion and Speculation core lessons.'],
    topics: ['opinion', 'speculation'], objectionIds: ['lay_opinion'],
  },
  {
    rule: '702',
    summary: 'Experts must be qualified, and their opinions must help the jury and rest on sufficient data and reliable methods, reliably applied. No formal tendering in Midlands.',
    explanation: ['See the Improper Opinion core lesson.'],
    topics: ['opinion', 'foundation'], objectionIds: ['expert_opinion', 'lack_foundation'],
  },
  {
    rule: '703',
    summary: 'Experts can base opinions on case facts they were told about or observed, even inadmissible ones experts would reasonably rely on, but can\'t simply pass inadmissible facts to the jury.',
    explanation: [
      'An expert can rely on a hearsay interview or a report if experts in the field reasonably rely on such things. That doesn\'t make the underlying facts admissible. The proponent can disclose inadmissible underlying facts to the jury only if their value in evaluating the opinion substantially outweighs prejudice, a reverse 403 balance.',
      'Watch for "conduit" testimony: an expert reciting a bystander\'s statement in detail is often hearsay dressed up as basis.',
    ],
    sayIt: ['Objection, Rule 703. The expert is relaying the hearsay contents of the interview to the jury, not explaining her opinion.'],
    topics: ['opinion', 'foundation', 'hearsay'], objectionIds: ['expert_opinion', 'hearsay'],
    realWorld: ['Matches Federal Rule 703. In criminal cases, the Supreme Court in Smith v. Arizona (2024) held that when an expert conveys an absent analyst\'s statements as the basis for an opinion, and the statements support the opinion only if true, they are offered for their truth for Confrontation Clause purposes.'],
  },
  {
    rule: '704',
    summary: 'An opinion can address the ultimate issue, except that in criminal cases experts can\'t say whether the defendant had the required mental state.',
    explanation: ['See the Improper Opinion core lesson. Ultimate-issue opinions are allowed but must still be helpful; bare legal conclusions usually aren\'t.'],
    topics: ['opinion'], objectionIds: ['expert_opinion', 'lay_opinion'],
  },
  {
    rule: '705',
    summary: 'An expert may state an opinion and reasons without first walking through all the underlying data, subject to cross.',
    explanation: ['Counsel may ask for the opinion early ("headline it") and then go to the basis. On cross, the expert can be required to disclose the underlying facts. Judges can order otherwise, and in mock trial many prefer some foundation first under 702.'],
    respond: ['"Rule 705 permits the opinion before the underlying data, Your Honor. We\'ll go through the basis next."'],
    realWorld: ['Identical to Federal Rule 705.'],
    topics: ['opinion'],
  },

  /* ---------------- Article VIII ---------------- */
  {
    rule: '801',
    summary: 'Defines hearsay: an out-of-court statement offered for its truth. Lists what is not hearsay: certain prior statements of a testifying witness, and opposing parties\' statements.',
    explanation: ['See the Hearsay core lesson for definitions, the "not for its truth" purposes, and 801(d).'],
    topics: ['hearsay'], objectionIds: ['hearsay'],
  },
  {
    rule: '802',
    summary: 'Hearsay is inadmissible unless a rule allows it.',
    explanation: ['See the Hearsay core lesson.'],
    topics: ['hearsay'], objectionIds: ['hearsay'],
  },
  {
    rule: '803',
    summary: 'Twenty-three hearsay exceptions that apply whether or not the declarant is available, from excited utterances to business records.',
    explanation: [
      'The mock trial workhorses:',
      '(1) Present sense impression: describing an event while or immediately after perceiving it. Timing is everything.',
      '(2) Excited utterance: about a startling event, while still under its stress. Can be minutes later if stress continues.',
      '(3) Then-existing state of mind or condition: "I\'m scared," "I plan to go to Denver tomorrow," "my back hurts." Not memory or belief to prove the fact remembered ("I\'m afraid because he hit me" is not admitted to prove he hit her).',
      '(4) Medical diagnosis or treatment: history, symptoms, and general cause told to get treatment. Fault and identity usually aren\'t pertinent.',
      '(5) Recorded recollection: the witness can\'t recall fully, made or adopted the record when fresh, and it\'s accurate. Read into evidence; becomes an exhibit only if the adverse party offers it.',
      '(6) Business records: made at or near the time by someone with knowledge, kept in a regular course of business, regular practice to make it, shown by a custodian or qualified witness (or 902(11) certification), unless the opponent shows untrustworthiness.',
      '(8) Public records: an office\'s activities, matters observed under a duty to report (but not police observations offered against a criminal defendant), and factual findings from authorized investigations in civil cases or against the government.',
      '(18) Learned treatises: read in through an expert, if established as reliable. Under the Midlands comment, the full treatise must be in the packet.',
      '(21) Reputation concerning character; (22) judgment of a previous felony conviction.',
    ],
    sayIt: ['Objection, hearsay. The statement was made twenty minutes later, after the witness had calmed down, so it is not an excited utterance.'],
    respond: ['"Present sense impression, Your Honor, 803(1). She described the car swerving as it happened."'],
    examples: [
      { setup: 'Car crash. Passerby on direct.', q: 'What did the driver of the blue car say as she got out?', a: 'She was screaming, "He came out of nowhere, he didn\'t even slow down!"', verdict: 'Proper', why: 'Startling event, said while still under its stress. Excited utterance, 803(2).' },
      { setup: 'Assault. Victim\'s friend on direct.', q: 'What did the victim tell you the next day?', a: 'She said she was afraid of him because he\'d hit her before.', verdict: 'Objectionable', why: 'Fear is a then-existing state of mind under 803(3), but "because he\'d hit her before" is a statement of memory offered to prove the fact remembered, which 803(3) excludes.' },
      { setup: 'Products case. Company quality manager on direct.', q: 'What is Exhibit 9?', a: 'Our daily inspection log. Inspectors fill it out at the end of each shift; we keep them in the normal course of business.', verdict: 'Proper', why: 'Lays the 803(6) foundation: made at the time, regular practice, kept in the course of business.' },
    ],
    topics: ['hearsay'], objectionIds: ['hearsay'],
    realWorld: [
      'Federal Rule 803 matches closely. A few differences: Federal 803(10) has a notice procedure for prosecutors using certifications of absence of a public record; Midlands doesn\'t. Midlands 803(24) is omitted, and the federal catch-all lives in Rule 807, which Midlands also omits.',
      'Real courts have long debated how much time can pass for a present sense impression and an excited utterance. There is no fixed clock, which makes these classic argument opportunities in mock trial.',
    ],
  },
  {
    rule: '804',
    summary: 'Hearsay exceptions that require the declarant to be unavailable: former testimony, dying declarations, statements against interest, family history, and forfeiture by wrongdoing.',
    explanation: [
      '804(a) defines unavailable: privilege, refusal despite a court order, lack of memory, death or illness, or absence despite reasonable efforts. The Midlands comment: a team doesn\'t "procure" unavailability by choosing not to call a witness.',
      '804(b)(1) Former testimony: offered against a party who had an opportunity and similar motive to develop it.',
      '804(b)(2) Dying declaration: in a homicide prosecution or civil case, about the cause or circumstances of what the declarant believed was imminent death.',
      '804(b)(3) Statement against interest: so contrary to the declarant\'s financial interest or so likely to expose them to liability that a reasonable person would say it only if true. In a criminal case, if offered to expose the declarant to criminal liability, it needs corroborating circumstances.',
      'In mock trial, the case packet usually tells you whether a person is unavailable (deceased, unable to be located). Check before you argue an 804 exception.',
    ],
    examples: [
      { setup: 'Robbery. Investigator on direct, the accomplice has since died.', q: 'What did the accomplice tell you?', a: 'He said, "I drove the getaway car, and Danny went inside."', verdict: 'Close call', why: '"I drove the getaway car" is against the declarant\'s penal interest. The part naming Danny shifts blame and may not be. In a criminal case corroborating circumstances are required; parse it statement by statement.' },
    ],
    topics: ['hearsay'], objectionIds: ['hearsay'],
    realWorld: ['Federal Rule 804 matches. The federal statement-against-interest corroboration language was updated in December 2024 to look at the totality of circumstances and any evidence that supports or undermines the statement; Midlands has that text.'],
  },
  {
    rule: '805',
    summary: 'Hearsay within hearsay is admissible only if each layer fits an exception.',
    explanation: ['A police report (layer one, maybe 803(8)) quoting a witness (layer two, needs its own exception or exclusion). Diagram the layers and solve each one.'],
    sayIt: ['Objection, hearsay within hearsay, Rule 805. The report may be a public record, but the neighbor\'s statement inside it has no exception.'],
    topics: ['hearsay'], objectionIds: ['hearsay'],
    realWorld: ['Identical to Federal Rule 805.'],
  },
  {
    rule: '806',
    summary: 'When hearsay comes in, the absent declarant\'s credibility can be attacked and supported as if they had testified.',
    explanation: ['If the other side gets an excited utterance from an absent bystander into evidence, you may impeach that bystander: inconsistent statements (no chance to explain needed), bias, convictions.'],
    topics: ['hearsay'],
    realWorld: ['Identical to Federal Rule 806.'],
  },

  /* ---------------- Article IX ---------------- */
  {
    rule: '901',
    summary: 'To use an exhibit, show evidence sufficient to support a finding that it is what you claim it is.',
    explanation: ['See the Lack of Foundation core lesson. 901(b) lists examples: a witness with knowledge, handwriting familiarity, comparison, distinctive characteristics, voice identification, telephone calls, public records, ancient documents (20 years), and process or system evidence.'],
    examples: [
      { setup: 'Harassment case. Plaintiff on direct.', q: 'How do you know Exhibit 2 is a text from the defendant?', a: 'It came from his number saved in my phone, it signs off "-J" like all his texts, and it mentions the dinner we\'d had the night before that only he and I knew about.', verdict: 'Proper', why: 'Distinctive characteristics and circumstances under 901(b)(4) support the finding. Doubts go to weight.' },
    ],
    topics: ['foundation'], objectionIds: ['lack_foundation'],
    realWorld: ['Matches Federal Rule 901. Real courts are still developing how to authenticate AI-generated or deepfaked media; the federal rules committee has considered amendments on that issue.'],
  },
  {
    rule: '902',
    summary: 'Some documents authenticate themselves: certified public records, official publications, newspapers, trade labels, notarized documents, and certified business records.',
    explanation: ['These need no witness to authenticate them, though they may still face hearsay or other objections. 902(11) lets a custodian\'s certification lay the business-record foundation; the Midlands comment says notice is satisfied if the record and certification are made available at the Captains\' Meeting.'],
    topics: ['foundation'],
    realWorld: ['Federal Rule 902 also includes (13) and (14), certifications for electronic records and copied data, added in 2017. Midlands omits (10), and doesn\'t include (13) or (14).'],
  },
  {
    rule: '903', practice: false,
    summary: 'You don\'t need the testimony of a witness who signed a document to authenticate it.',
    explanation: ['Any proper 901 or 902 method works; an attesting witness isn\'t required.'],
    realWorld: ['Identical to Federal Rule 903.'],
  },

  /* ---------------- Article X ---------------- */
  {
    rule: '1001', practice: false,
    summary: 'Definitions for the best evidence rule: writing, recording, photograph, original, duplicate.',
    explanation: ['An "original" of electronic information includes any accurate printout. A "duplicate" is an accurate mechanical or electronic copy.'],
    realWorld: ['Identical to Federal Rule 1001.'],
  },
  {
    rule: '1002',
    summary: 'To prove what a writing, recording, or photo says, use the original (or an allowed substitute), not a witness\'s description.',
    explanation: [
      'The "best evidence" rule applies only when you are proving the content of the document: "What did the contract say about delivery?" It doesn\'t apply when a witness testifies to an event that happens to have been recorded ("I saw him take the money").',
      'The Midlands comment: you can\'t object that the original isn\'t in the case packet. The packet copy counts.',
    ],
    sayIt: ['Objection, Rule 1002. The witness is describing what the contract says. The document itself is the best evidence of its terms.'],
    examples: [
      { setup: 'Contract case. Plaintiff on direct, contract not yet introduced.', q: 'What did the contract say about late fees?', verdict: 'Objectionable', why: 'Proving the content of a writing. Use the contract (an exhibit), unless 1004 or 1007 applies.' },
      { setup: 'Robbery. Clerk on direct; the robbery was also on video.', q: 'What did you see the man do?', verdict: 'Proper', why: 'The clerk is testifying to what she saw, not to the video\'s content. 1002 doesn\'t apply.' },
    ],
    objectionIds: ['lack_foundation'],
    realWorld: ['Federal Rule 1002 matches, without the comment.'],
  },
  {
    rule: '1003', practice: false,
    summary: 'Duplicates are as good as originals unless authenticity is genuinely questioned or it would be unfair.',
    explanation: ['Photocopies and printouts generally satisfy 1002.'],
    realWorld: ['Identical to Federal Rule 1003.'],
  },
  {
    rule: '1004',
    summary: 'Other proof of content is allowed if the original is lost (not in bad faith), unobtainable, held by the opponent who was on notice, or not closely related to a controlling issue.',
    explanation: ['If the original letter was accidentally destroyed, a witness may describe its contents.'],
    realWorld: ['Identical to Federal Rule 1004.'],
  },
  {
    rule: '1005', practice: false,
    summary: 'Official records can be proved with certified copies or copies a witness compared to the original.',
    explanation: ['If no such copy can be obtained with reasonable diligence, other evidence of content may be used.'],
    realWorld: ['Identical to Federal Rule 1005.'],
  },
  {
    rule: '1006',
    summary: 'Summaries or charts can prove the content of voluminous records that can\'t conveniently be examined in court, if the underlying records are made available.',
    explanation: ['A summary admitted under 1006 is evidence itself. Contrast Rule 107 illustrative aids, which only help explain.'],
    realWorld: ['Federal Rule 1006 was amended in December 2024 to make clear a summary is admissible whether or not the underlying records are in evidence. Midlands matches.'],
  },
  {
    rule: '1007', practice: false,
    summary: 'A party\'s own testimony or written statement about a document\'s contents can prove those contents against them.',
    explanation: ['No need to account for the original.'],
    realWorld: ['Identical to Federal Rule 1007.'],
  },
  {
    rule: '1008', practice: false,
    summary: 'The judge decides preliminary facts for admitting substitutes for originals; the jury decides whether a writing existed, which is the original, and whether other evidence accurately reflects it.',
    explanation: ['This splits work under 104(a) and 104(b).'],
    realWorld: ['Identical to Federal Rule 1008.'],
  },

  /* ---------------- Article XI ---------------- */
  {
    rule: '1101', practice: false,
    summary: 'The rules apply in all Midlands civil and criminal proceedings; only privilege rules apply to the judge\'s preliminary fact determinations.',
    explanation: ['Read with 104(a): when the judge decides admissibility, the rules (other than privilege) don\'t bind them.'],
    realWorld: ['Federal Rule 1101 also lists proceedings where the rules don\'t apply, such as grand juries, sentencing, bail, and search warrants. Midlands omits those.'],
  },
  {
    rule: '1102', practice: false,
    summary: 'AMTA amends the Midlands Rules at its annual Board Meeting or by special vote.',
    explanation: ['Check the version date on your rules each season. The app uses the September 15, 2025 text.'],
    realWorld: ['Federal Rules are amended through the Judicial Conference, the Supreme Court, and Congress, usually taking effect on December 1.'],
  },
  {
    rule: '1103', practice: false,
    summary: 'The rules are cited as the Midlands Rules of Evidence.',
    explanation: ['In a round, "Rule 803(2)" or "Midlands Rule 803(2)" both work.'],
    realWorld: ['Federal Rule 1103: "Federal Rules of Evidence."'],
  },
];

export const OMITTED_NOTES: OmittedNote[] = [
  { rule: '105', federalTitle: 'Limiting Evidence That Is Not Admissible Against Other Parties or for Other Purposes', note: 'In federal court, when evidence is admissible for one purpose but not another, the judge must give a limiting instruction on request. Midlands omits it, so there is no formal mechanism to ask for one. Expect judges to hold you to the purpose you stated, and expect 403 exclusion arguments to be a bit stronger.' },
  { rule: '302', federalTitle: 'Applying State Law to Presumptions in Civil Cases', note: 'A federalism rule: state law governs presumptions on state-law claims. It has no role in a single-state system like Midlands.' },
  { rule: '412', federalTitle: 'Sex-Offense Cases: The Victim\'s Sexual Behavior or Predisposition', note: 'The "rape shield" rule. In real courts it bars most evidence of a victim\'s other sexual behavior. Mock trial cases avoid this subject matter, so it is omitted.' },
  { rule: '413', federalTitle: 'Similar Crimes in Sexual-Assault Cases', note: 'In real federal sexual assault prosecutions, the defendant\'s other sexual assaults may be admitted for any relevant purpose, including propensity, an exception to 404. Omitted in Midlands.' },
  { rule: '414', federalTitle: 'Similar Crimes in Child-Molestation Cases', note: 'Like 413 for child molestation cases. Omitted in Midlands.' },
  { rule: '415', federalTitle: 'Similar Acts in Civil Cases Involving Sexual Assault or Child Molestation', note: 'Extends 413 and 414 to civil cases. Omitted in Midlands.' },
  { rule: '502', federalTitle: 'Attorney-Client Privilege and Work Product; Limitations on Waiver', note: 'Governs when disclosing privileged material, often by accident in discovery, waives the privilege. Mock trial has no discovery, so it is omitted.' },
  { rule: '604', federalTitle: 'Interpreter', note: 'Requires interpreters to be qualified and sworn. Omitted in Midlands.' },
  { rule: '606', federalTitle: 'Juror\'s Competency as a Witness', note: 'Bars jurors from testifying at the trial and limits testimony about deliberations when a verdict is challenged. Omitted in Midlands.' },
  { rule: '706', federalTitle: 'Court-Appointed Expert Witnesses', note: 'Lets a federal judge appoint a neutral expert. Midlands omits it, consistent with Rule 614 barring the court from calling witnesses.' },
  { rule: '807', federalTitle: 'Residual Exception', note: 'The federal catch-all: hearsay not covered by 803 or 804 can come in if it is supported by sufficient guarantees of trustworthiness and is more probative on the point than other reasonably available evidence, with notice. Midlands omits it. If no listed exception fits, the statement is out, and "it\'s reliable" is not an argument.' },
];

export const LESSON_BY_RULE = Object.fromEntries(RULE_LESSONS.map(l => [l.rule, l]));
export const OMITTED_BY_RULE = Object.fromEntries(OMITTED_NOTES.map(n => [n.rule, n]));
