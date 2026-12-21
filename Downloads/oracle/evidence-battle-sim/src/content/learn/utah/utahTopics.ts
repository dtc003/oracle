import { TopicLesson } from '../types';

/**
 * The core objections under the Utah Simplified Mock Trial Rules of Evidence (2027). DRAFT: pending coach review.
 * Ids match the AMTA topics so students can flip between rulebooks on the same lesson.
 * "How Utah differs" compares with the AMTA Midlands rules; "real courtrooms" compares with the Federal Rules as of December 2026.
 */
export const UTAH_TOPICS: TopicLesson[] = [
  /* ------------------------------------------------------------ */
  {
    id: 'relevance',
    title: 'Relevance',
    rules: ['401', '402'],
    summary: 'Evidence has to make a fact that matters to the case more or less likely. If it does nothing for any fact that matters, it stays out.',
    explanation: [
      'Relevance is the first gate. Utah Rule 401 says evidence is relevant if (a) it has any tendency to make a fact more or less probable than it would be without the evidence, and (b) the fact matters in determining the action. "Any tendency" is a low bar. The evidence only has to nudge the fact one way or the other; it does not have to prove it.',
      'Part (b) does the real work. A fact "matters in determining the action" when it bears on an element of the charge or claim, a defense, damages, or a witness\'s credibility. Evidence about something nobody has to decide is irrelevant, no matter how interesting it is.',
      'Rule 402 is the consequence: relevant evidence comes in unless another rule keeps it out, and irrelevant evidence never comes in. Because the bar is so low, relevance alone rarely wins. Most fights move to Rule 403 (unfair prejudice), Rule 404 (character), or Rule 802 (hearsay).',
      'The Utah Handbook stresses one point that students forget: a witness\'s credibility is always relevant. Questions that show bias, motive, or interest are allowed even if they have nothing to do with the events of the case. Utah also lets cross-examination reach anything in the witness\'s statement (Rule 611(b)), so "that wasn\'t covered on direct" is not a relevance objection.',
    ],
    test: [
      'What fact is this offered to prove? Make the other side name it.',
      'Does that fact matter: an element, a defense, damages, or credibility?',
      'Does the evidence make that fact even slightly more or less likely?',
      'If yes to both, it\'s relevant. Your better objection is probably 403, 404, or hearsay.',
    ],
    sayIt: [
      'Objection, Your Honor, relevance. Rule 401. Where the defendant went to high school has nothing to do with whether he set the fire.',
      'Objection, relevance, Rules 401 and 402. Counsel is asking about the witness\'s car, which is not at issue in this case.',
    ],
    respond: [
      'Name the fact and connect it in one sentence: "Your Honor, it goes to motive. The debt gave her a reason to take the money."',
      'Point to credibility: "It goes to bias, Your Honor. The witness was fired by the defendant last year."',
      'Tie it to the elements in the case packet\'s jury instructions: "It goes to whether the officer\'s force was reasonable, which is the central question."',
    ],
    examples: [
      { setup: 'Arson case. Fire investigator on direct.', q: 'What is your favorite part of your job?', a: 'Teaching kids about fire safety.', verdict: 'Objectionable', why: 'Nothing about this bears on how or why the fire started. It is irrelevant unless counsel ties it to something, and a little background on direct is often tolerated before an objection is worth making.' },
      { setup: 'Murder case. Defendant\'s business partner on cross.', q: 'You and the defendant argued about money the week before, didn\'t you?', a: 'We did.', verdict: 'Proper', why: 'A money dispute can show motive or bias. Either one is a fact that matters, so it clears Rule 401 easily.' },
      { setup: 'Excessive force case. Plaintiff\'s teacher on cross.', q: 'You were once suspended by the school district, weren\'t you?', verdict: 'Close call', why: 'If the suspension gives the teacher a reason to dislike the district or the police department, it goes to bias and is relevant under 608(c). If it is just an unrelated bad act, it is irrelevant and possibly improper character evidence.' },
    ],
    pitfalls: [
      'Using relevance when the real problem is prejudice. If the evidence matters but is inflammatory, say 403.',
      'Forgetting credibility. Bias, motive, and interest are always relevant.',
      'Making a speech. Under the Handbook\'s procedure, state the basis briefly ("Objection, relevance") and wait to be asked for more.',
    ],
    differences: [
      'Utah\'s Rules 401 and 402 are simplified versions of the Midlands rules but work the same way. Midlands 402 also lists the Constitution and statutes as reasons to exclude relevant evidence; Utah just says "except as otherwise provided in these rules."',
      'Midlands adds a comment limiting relevant evidence to the case materials. Utah handles that through Rule 614 (invention of fact) and Competition Rules 2.3 and 2.4 instead.',
      'AMTA has bundled Midlands case law on relevance. Utah relies on the law in its own case packet each year.',
    ],
    realWorld: [
      'Federal Rules 401 and 402 use the same test ("any tendency" and "of consequence in determining the action").',
      'In real trials many relevance fights happen before trial in motions in limine. Utah mock trial prohibits motions other than to strike and to admit evidence (Competition Rule 4.7), so everything is argued live.',
    ],
    objectionIds: ['relevance'],
    battle: { examType: 'DIRECT', witness: 'RANDOM' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'prejudice',
    title: 'Unfair Prejudice (Rule 403)',
    rules: ['403'],
    summary: 'The court may exclude relevant evidence if its value is substantially outweighed by unfair prejudice, confusion, misleading the fact finder, wasted time, or needless repetition.',
    explanation: [
      'Rule 403 sits on top of relevance. The judge weighs how much the evidence actually helps against five dangers in the Utah text: unfair prejudice, confusing the issues, misleading the finder of fact, wasting time, and needlessly presenting cumulative evidence.',
      'Two phrases decide most arguments. "Unfair": all good evidence hurts the other side. Prejudice is unfair when it invites a decision on an improper basis, such as disgust, sympathy, or a sense that someone is a bad person. "Substantially outweighed": the scale tilts toward admission, so a close call means the evidence comes in.',
      'The Handbook lists unfair prejudice as new this year and uses a strong example: two dozen close-up photos of a child victim, offered when the cause of death is not seriously disputed. The value is small and the risk of an emotional decision is large.',
      'Because Utah trials are bench trials (Competition Rule 4.9), some judges see less danger in prejudice than they would with a jury. Make the argument concrete: say exactly what the improper use is and why the evidence adds little, for example because the point is undisputed or another witness already covered it.',
    ],
    test: [
      'Name the danger: unfair prejudice, confusion, misleading, waste of time, or cumulative.',
      'How much does the evidence really add? Is the point disputed?',
      'Is the danger an improper basis for decision, not just harm to your side?',
      'Is the danger substantially greater than the value? If it\'s close, expect to lose.',
    ],
    sayIt: [
      'Objection, Your Honor, Rule 403. These photographs add nothing to the cause of death, which isn\'t disputed, and their only effect is to inflame.',
      'Objection, cumulative under Rule 403. This is the third time the witness has described the same injury.',
    ],
    respond: [
      'Stress value: "This is the central disputed fact, and this exhibit is the best evidence of it."',
      'Show the prejudice is fair: "It\'s damaging because it\'s true, Your Honor, not because it\'s inflammatory."',
      'Offer to narrow it: one photo instead of five, or move on after one answer.',
      'Remind the court of the standard: "Substantially outweighed, Your Honor."',
    ],
    examples: [
      { setup: 'Murder case. Medical examiner on direct.', q: 'How did the victim die?', a: 'Hypothermia after being locked in the walk-in cooler.', verdict: 'Proper', why: 'Cause of death is central. A clinical description is not unfairly prejudicial.' },
      { setup: 'Same case. Victim\'s sister on direct.', q: 'How has your family coped since the funeral?', a: 'My mother hasn\'t left the house in months. We\'re all broken.', verdict: 'Objectionable', why: 'Grief does not help decide who locked the cooler. It invites a sympathy verdict, which substantially outweighs its tiny value (and it may also be irrelevant under 401).' },
      { setup: 'Arson case. Second firefighter on direct, after the first described the same scene.', q: 'Please describe the burned dormitory room again.', verdict: 'Close call', why: 'If the second firefighter only repeats the first, it is needlessly cumulative. If they add something new (a different vantage point, a later time), it comes in.' },
    ],
    pitfalls: [
      'Saying "prejudicial" without saying why it\'s unfair. Judges hear "it hurts my case" and overrule.',
      'Using 403 when a specific rule fits better. Character is 404; hearsay is 802. Cite the specific rule first and add 403 as backup.',
      'Using 403 objections only to interrupt a strong cross. The Handbook mentions this tactic, but judges score attorneys, and a string of weak objections reads poorly.',
    ],
    differences: [
      'Utah 403 matches Midlands 403 in substance. Utah lists five dangers (it folds "undue delay" into "wasting time") and speaks of "the finder of fact" because every Utah round is a bench trial.',
      'Midlands omits Rule 105 (limiting instructions) and so does Utah, so neither rulebook gives you a formal way to ask that evidence be used for only one purpose.',
    ],
    realWorld: [
      'Federal Rule 403 has the same "substantially outweighed" balance and lists undue delay separately.',
      'Real lawyers often offer to stipulate to a fact to keep out inflammatory proof of it (Old Chief v. United States, 1997). In Utah mock trial, stipulations come only from the case packet (Competition Rule 2.2), so you can\'t create new ones during a round.',
    ],
    objectionIds: ['unfair_prejudice'],
    battle: { examType: 'DIRECT', witness: 'RANDOM' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'character',
    title: 'Character Evidence',
    rules: ['404', '406', '608', '609'],
    summary: 'You can\'t prove someone acted a certain way this time because of the kind of person they are. A criminal defendant can open that door, and other acts can come in for a different purpose.',
    explanation: [
      'Rule 404(a) bans the propensity inference: "She\'s a hothead, so she probably started the fight." Rule 404(b)(1) bans the same reasoning with past acts: "He stole before, so he stole this time." (The published Utah text prints 404(a)(1) twice, as (1) and (2). Read them as one rule.)',
      'Utah has only two exceptions in 404(a)(3). First, a criminal defendant may offer evidence of their own character trait (say, peacefulness in an assault case), and then the prosecution may rebut it. Second, a witness\'s character for truthfulness can come in under Rule 608. That\'s it: Utah has no separate exception for the victim\'s character or a first-aggressor rebuttal.',
      'Rule 404(b)(2) is the other door. A past act can come in for a non-character purpose: motive, opportunity, intent, preparation, plan, knowledge, identity, absence of mistake, or lack of accident. The Handbook\'s example: a prior conviction for breaking into the same house can show the defendant knew she had no permission to enter, not that she is the breaking-in type.',
      'Rule 406 lets habit in. A habit is a regular, specific, almost automatic response to a repeated situation ("she locks the cooler every night at 10"), not a general trait ("she\'s careful"). The Handbook admits the line is blurry; argue frequency and specificity.',
      'Impeachment is separate. Rule 608 lets any party attack credibility with opinion about truthfulness, qualifying convictions, prior inconsistent statements, and bias. Utah 608(b) is broad: impeachment evidence can be reputation, opinion, or specific instances of conduct, subject to the other rules. Rule 609 admits convictions punishable by more than a year if within the last 10 years, or any conviction for a crime of dishonesty or false statement. Rule 610 bars using religious beliefs to attack or support credibility.',
    ],
    test: [
      'Is this about the kind of person someone is, or a past act?',
      'Is it offered to show they acted the same way this time? If so, it\'s barred unless an exception applies.',
      'Did a criminal defendant offer their own trait? Then the prosecution may rebut.',
      'Is there a real non-character purpose under 404(b)(2)? Walk the reasoning without "that\'s the type of person they are."',
      'Is it really habit (regular, specific, semi-automatic)?',
      'Is it impeachment of a witness? Check 608, 609, and 610 instead.',
    ],
    sayIt: [
      'Objection, Your Honor, improper character evidence, Rule 404(a). Counsel is offering the defendant\'s temper to show she acted on it that night.',
      'Objection, Rule 404(b). The earlier theft is offered only to show the defendant is a thief.',
      'Objection, Your Honor, the defendant has not put her character at issue.',
      'Objection, Rule 610. The witness\'s religion can\'t be used to support her credibility.',
    ],
    respond: [
      'Name a non-character purpose and walk it: "It shows knowledge, Your Honor. He\'d been warned about the faulty wiring a week earlier."',
      'Point to the door: "The defendant\'s own witness testified he\'s never harmed anyone. We may rebut under 404(a)(3)."',
      'Point to impeachment: "This is offered under Rule 608 to impeach, Your Honor."',
      'Argue habit: "It\'s her routine practice, Rule 406. She closed up the same way every night for three years."',
    ],
    examples: [
      { setup: 'Assault case. Prosecution calls the defendant\'s coworker.', q: 'Has the defendant gotten into fights at work before?', a: 'Twice.', verdict: 'Objectionable', why: 'Pure propensity. The prosecution can\'t open with the defendant\'s character (404(a)(1), 404(b)(1)).' },
      { setup: 'Same case. Defense calls the defendant\'s coach.', q: 'Do you have an opinion about the defendant\'s character for peacefulness?', a: 'In my opinion he\'s the calmest kid I\'ve ever coached.', verdict: 'Proper', why: 'A criminal defendant may offer his own pertinent trait under 404(a)(3). Utah has no notice requirement for this, unlike AMTA.' },
      { setup: 'Same coach, now on cross.', q: 'You know he was suspended last spring for shoving a teammate, don\'t you?', verdict: 'Proper', why: 'Once the defendant offers his character, the prosecution may rebut. Asking about a specific incident is a fair test of the coach\'s opinion, as long as the incident is in the case materials.' },
      { setup: 'Murder case. Business partner\'s witness on cross.', q: 'You were convicted of embezzlement fifteen years ago, weren\'t you?', a: 'Yes.', verdict: 'Proper', why: 'Embezzlement is a crime of dishonesty, so Rule 609 (and 608(a)(2)) allows it no matter how old it is. The 10-year limit applies only to convictions that aren\'t crimes of dishonesty.' },
      { setup: 'Café case. Manager on direct.', q: 'What did Ms. Caine do at closing time every night?', a: 'Every night for three years she counted the till, locked the cooler, and set the alarm at 10:15.', verdict: 'Proper', why: 'A specific, regular, repeated routine is habit under Rule 406, which 404(a) does not exclude.' },
    ],
    pitfalls: [
      'Letting the prosecution go first with the defendant\'s character. Only the defendant can open that door.',
      'Reciting the 404(b) list ("intent!") without explaining how the act proves intent without passing through propensity.',
      'Mixing up 404 and 608. Rule 404 is about conduct on the occasion in dispute; 608 is about whether a witness is telling the truth now.',
      'Applying AMTA\'s Rule 405 form limits. Utah has no Rule 405, and 608(b) allows specific instances for impeachment.',
    ],
    differences: [
      'AMTA (Midlands) 404(a)(2) has three criminal exceptions: the defendant\'s own trait, the alleged victim\'s trait, and the victim\'s peacefulness in a homicide first-aggressor case. Utah keeps only the defendant\'s own trait.',
      'AMTA requires written notice at the Captains\' Meeting before a defendant offers character evidence, and prosecution notice before using 404(b) evidence. Utah has no notice requirement.',
      'AMTA Rule 405 limits the form of character evidence (reputation or opinion on direct, specific instances on cross). Utah has no Rule 405.',
      'AMTA Rule 609 has separate balancing tests for defendants and witnesses, a 10-year notice rule, and pardon and juvenile provisions. Utah\'s 609 is one sentence: felony-level convictions within 10 years, or any crime of dishonesty.',
    ],
    realWorld: [
      'Federal Rule 404 matches Midlands, with the victim and first-aggressor exceptions, and since 2020 requires prosecutors to give written notice of 404(b) evidence stating the purpose and reasoning.',
      'Federal Rule 608(b) bars extrinsic evidence of specific instances to attack truthfulness; you can ask about them on cross but must take the answer. Utah 608(b) is broader and says its version is "different from URE and FRE."',
      'Federal Rule 609 balances probative value against prejudice, more strictly for criminal defendants, and convictions older than 10 years need written notice and a strong showing.',
    ],
    objectionIds: ['character'],
    battle: { examType: 'DIRECT', witness: 'CHARACTER' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'speculation',
    title: 'Speculation and Personal Knowledge',
    rules: ['602', '701'],
    summary: 'A lay witness can testify only to what they perceived. Questions asking for guesses, other people\'s thoughts, or events the witness didn\'t see call for speculation.',
    explanation: [
      '"Speculation" isn\'t a rule number. It is shorthand for Rule 602 (personal knowledge) and Rule 701 (a lay opinion must be rationally based on the witness\'s perception). A witness is there to report what they saw, heard, felt, and did, not to fill gaps with guesses.',
      'The classic speculation questions: other people\'s minds ("Why do you think she left?"), hypotheticals ("What would have happened if you had stayed?"), and events the witness did not perceive ("What was going on upstairs while you were in the kitchen?").',
      'Not every estimate is speculation. The Handbook notes that witnesses may give estimates and approximations rationally based on what they perceived: about how fast a car was going, roughly how long something took. The line is between drawing an ordinary inference and guessing.',
      'Rule 602 has one carve-out: an expert providing an opinion under Rule 703 doesn\'t need personal knowledge. (The published text says "option"; it means "opinion.")',
      'Keep this separate from invention of fact. The Handbook warns that lack of personal knowledge is not the same as creating a material fact. A witness statement may state a fact the witness had no way of knowing; that\'s a 602 problem. A witness who adds a material fact not in their statement is a Rule 614 problem.',
    ],
    test: [
      'Does the question ask about something the witness personally perceived?',
      'Is it about another person\'s thoughts or knowledge? The witness can describe what that person said or did, not what they were thinking.',
      'Is it a hypothetical ("what would," "could it have")? Lay witnesses don\'t answer those.',
      'Is it an estimate based on what the witness saw? That\'s usually fine under 701.',
    ],
    sayIt: [
      'Objection, Your Honor, calls for speculation. Rules 602 and 701. The witness can\'t know what the defendant was thinking.',
      'Objection, lack of personal knowledge, Rule 602. The witness was asleep at the time.',
      'Objection, counsel is asking the witness to guess.',
    ],
    respond: [
      'Show the perception: "She watched him for several minutes, Your Honor. She can describe how he acted."',
      'Rephrase to observations: "I\'ll rephrase. What did you see him do?"',
      'Frame it as an estimate: "I\'m asking for an estimate based on what she saw, Your Honor."',
      'Offer the out the Handbook suggests: "She can answer if she knows, or tell the court she doesn\'t."',
    ],
    examples: [
      { setup: 'Arson case. Dorm resident on direct.', q: 'Why do you think the defendant was hurrying away?', a: 'Because he knew what he\'d done.', verdict: 'Objectionable', why: 'The witness can describe what she saw (he was running, looked back, carried a bag), not what was in his mind.' },
      { setup: 'Same witness.', q: 'How far away was the person you saw?', a: 'Maybe thirty yards. About the length of the parking lot.', verdict: 'Proper', why: 'An estimate rationally based on what she saw is allowed under Rule 701.' },
      { setup: 'Same witness on cross.', q: 'If the lights had been on, you would have seen his face clearly, wouldn\'t you?', verdict: 'Close call', why: 'A hypothetical about her own vision is speculative. A judge may allow it on cross as a test of her ability to see, but a sharp objection has a good chance.' },
    ],
    pitfalls: [
      'Objecting to every opinion. "He seemed angry" is a normal lay opinion based on perception.',
      'Confusing speculation with invention of fact. They are different objections under different rules.',
      'Forgetting the expert carve-out. Experts may give opinions without personal knowledge.',
    ],
    differences: [
      'Midlands 602 says the personal knowledge rule "does not apply to a witness\'s expert testimony under Rule 703." Utah says the same thing in one sentence (with the "option" typo).',
      'Midlands 701 bars opinions "based on scientific, technical, or other specialized knowledge within the scope of Rule 702." Utah 701(c) says "not based on specialized or technical knowledge." The test is the same.',
    ],
    realWorld: [
      'Federal Rules 602 and 701 work the same way. "Calls for speculation" is a phrase lawyers use in every jurisdiction even though no rule uses the word.',
    ],
    objectionIds: ['speculation', 'personal_knowledge'],
    battle: { examType: 'CROSS', witness: 'RANDOM' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'opinion',
    title: 'Improper Opinion (Lay and Expert)',
    rules: ['701', '702', '703', '704', '705'],
    summary: 'Lay witnesses give opinions only from their own perception. Experts need foundation under Rule 702. Nobody may say how the case should be decided.',
    explanation: [
      'Lay opinions (Rule 701) must be (a) rationally based on the witness\'s perception, (b) helpful, and (c) not based on specialized or technical knowledge. "She looked scared" passes. "He was legally drunk" fails, because it needs specialized training, as the Handbook\'s example shows.',
      'Expert opinions (Rule 702(a)) need a witness qualified by knowledge, skill, experience, training, or education, whose specialized knowledge will help, based on sufficient facts or data, using reliable principles and methods, reliably applied to this case.',
      'Utah does not let you ask the judge to "qualify" or "tender" the expert. Rule 702(b) says an attorney shall not ask the court to qualify an expert in any field before offering an opinion, and Competition Rule 4.19 says the motion to tender is not allowed. Lay the foundation through questions (education, training, experience, what they reviewed), then ask for the opinion. The other side may then object that the foundation is lacking or the opinion falls outside the expert\'s field.',
      'Rule 703 lets an expert rely on facts that aren\'t themselves admissible. Rule 705 lets the other side ask about those underlying facts on cross.',
      'Rule 704 is where Utah departs most. Testimony about how the case should be decided, including the guilt or innocence of a defendant, is not admissible. An opinion that touches an issue the judge must decide is fine ("the fire started in the closet"); an opinion that decides the case ("the defendant is guilty," "the officer used excessive force") is not.',
    ],
    test: [
      'Lay witness? Is the opinion based on what they perceived, helpful, and free of specialized knowledge?',
      'Expert? Has counsel laid foundation for qualification, basis, and method through questions?',
      'Did counsel try to tender the expert? That\'s barred in Utah.',
      'Is the opinion within the field the foundation covered?',
      'Does it tell the judge how to decide the case, or someone\'s guilt? That\'s barred by 704.',
    ],
    sayIt: [
      'Objection, Your Honor, improper lay opinion, Rule 701. Whether the plaintiff had Asperger\'s syndrome requires specialized knowledge.',
      'Objection, lack of foundation for an expert opinion, Rule 702. Counsel hasn\'t established the witness\'s training in fire cause analysis.',
      'Objection, Rule 704. The witness is testifying about how the case should be decided.',
      'Objection, Your Honor. Under Competition Rule 4.19 the motion to tender is not allowed.',
    ],
    respond: [
      'Lay: "It\'s based on what he saw that night, and anyone can tell when someone is upset."',
      'Expert: lay more foundation, then ask again. "I\'ll ask a few more questions about her training, Your Honor."',
      '704: "The opinion embraces an issue, Your Honor, but it doesn\'t tell the court how to decide. Rule 704\'s second sentence allows it."',
    ],
    examples: [
      { setup: 'Excessive force case. Student witness on direct.', q: 'How did the plaintiff look when the officer approached?', a: 'Nervous. He was rocking back and forth and wouldn\'t look up.', verdict: 'Proper', why: 'A lay impression rationally based on perception, with the details that support it.' },
      { setup: 'Same case. Police training expert on direct, after foundation.', q: 'In your opinion, did the officer use excessive force?', verdict: 'Objectionable', why: 'That is the question the judge must decide. Under Utah 704 it isn\'t admissible. Ask whether the officer\'s actions were consistent with accepted training standards instead.' },
      { setup: 'Arson case. Fire investigator on direct.', q: 'Your Honor, I now tender Ms. Ruiz as an expert in fire investigation.', verdict: 'Objectionable', why: 'Utah 702(b) and Competition Rule 4.19 prohibit asking the court to qualify or tender an expert. Lay foundation and ask the opinion directly.' },
      { setup: 'Same investigator.', q: 'Based on your training and your examination of the burn patterns, do you have an opinion about where the fire started?', a: 'Yes. In the closet of room 214.', verdict: 'Proper', why: 'Proper foundation, an opinion within the field, and it embraces an issue without telling the court how to decide.' },
    ],
    pitfalls: [
      'Tendering the expert out of AMTA or real-court habit.',
      'Asking an expert the ultimate question ("Was the defendant negligent?").',
      'Objecting to a lay impression that is just ordinary observation.',
    ],
    differences: [
      'Midlands 704(a) says an opinion is not objectionable just because it embraces an ultimate issue, with an exception only for an expert\'s opinion on a criminal defendant\'s mental state (704(b)). Utah goes further: no witness may testify about how the case should be decided, including guilt or innocence.',
      'Midlands 702 requires the proponent to show the requirements are met "more likely than not" (the 2023 federal wording). Utah keeps the older four-part list without that phrase.',
      'Both rulebooks bar formal certification of experts. Midlands says it in a comment to Rule 702; Utah says it in Rule 702(b) and Competition Rule 4.19.',
      'Midlands 703 limits disclosing inadmissible facts behind an opinion unless their value substantially outweighs prejudice. Utah 703 has no such limit; Rule 705 just lets the other side ask about the facts on cross.',
    ],
    realWorld: [
      'Federal Rule 704(a) allows ultimate-issue opinions, but federal courts still exclude opinions that are bare legal conclusions ("he was negligent"), so the practical result is closer to Utah than the text suggests.',
      'Federal Rule 702 was amended in 2023 to stress that the judge must find each requirement "more likely than not" before admitting expert testimony.',
      'Many real judges discourage formal tendering in front of a jury, because it can sound like the judge vouching for the expert. The Utah Handbook gives this as the reason for its rule.',
    ],
    objectionIds: ['lay_opinion', 'expert_opinion'],
    battle: { examType: 'DIRECT', witness: 'EXPERT' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'foundation',
    title: 'Lack of Foundation',
    rules: ['602', '702', '901', '1003'],
    summary: 'Before a witness testifies about something, or an exhibit comes in, counsel must show how the witness knows it and that the exhibit is what it claims to be.',
    explanation: [
      'Foundation is the "who, what, where, when, why, or how" that shows a witness has knowledge of the subject. The Handbook frames it this way: the objection is not that the witness can\'t testify about the topic, but that counsel hasn\'t yet shown they can. Competition Rule 4.13(2) lists it as its own objection.',
      'For testimony, foundation means personal knowledge (Rule 602): were you there, could you see, how do you know?',
      'For experts, foundation means qualification and basis under Rule 702: education, training, experience, and what the expert reviewed. Without it, object to lack of foundation for the opinion.',
      'For exhibits, follow the Handbook\'s steps: identify the marked exhibit, show opposing counsel, ask to approach, hand it to the witness, ask whether they recognize it and how, establish that it is a fair and accurate copy, then offer it into evidence. Offer it before asking substantive questions about it. If it isn\'t admitted, you may not refer to it in testimony or closing.',
      'Utah makes authentication easier than real court. Rule 901 bars a witness from denying the authenticity of any complete, unaltered case material, and Rule 1003 treats a complete, unaltered duplicate like the original. Foundation for an exhibit is mostly about whether this witness knows enough about it, not whether it is genuine.',
      'Only exhibits in the case packet can be used, they can\'t be altered or marked, and they may be enlarged only as demonstratives (Competition Rule 4.12).',
    ],
    test: [
      'Has counsel shown how this witness knows the fact (saw it, heard it, did it)?',
      'For an expert, has counsel shown qualifications and what the opinion is based on?',
      'For an exhibit, has the witness recognized it and explained how they know it?',
      'Is counsel asking about the substance of an exhibit before offering it?',
    ],
    sayIt: [
      'Objection, Your Honor, lack of foundation. The witness has never seen this report.',
      'Objection, lack of foundation, Rule 602. Counsel hasn\'t established that the witness was present.',
      'Objection, lack of foundation for an expert opinion, Rule 702.',
    ],
    respond: [
      'Lay the missing piece: "I\'ll lay more foundation, Your Honor." Then ask the who, what, when, and how questions.',
      'Point to what you already established: "She testified she prepared this log herself every shift."',
      'For authenticity complaints: "Under Rule 901, a witness can\'t deny the authenticity of complete, unaltered case material."',
    ],
    examples: [
      { setup: 'Café case. Forensic accountant on direct.', q: 'What does Exhibit 4 show about the café\'s losses?', verdict: 'Objectionable', why: 'Counsel jumped to substance before the witness recognized the exhibit, explained it, and counsel offered it. Lay foundation and move to admit first.' },
      { setup: 'Same accountant.', q: 'Do you recognize Exhibit 4? How?', a: 'Yes. It\'s the ledger summary I prepared after reviewing six months of the café\'s records.', verdict: 'Proper', why: 'This is the foundation: recognition and how she knows it. Next, ask if it\'s a fair and accurate copy and offer it.' },
      { setup: 'Arson case. Roommate on cross.', q: 'That text message in Exhibit 7 isn\'t really from your phone, is it?', a: 'No, I never sent that.', verdict: 'Objectionable', why: 'Rule 901 bars a witness from denying the authenticity of complete, unaltered case material. The opposing attorney can object and impeach.' },
    ],
    pitfalls: [
      'Asking about an exhibit\'s contents before it is admitted.',
      'Using lack of foundation as a vague catch-all. Say what is missing.',
      'Treating authenticity as an open question. In Utah, case materials are authentic by rule.',
    ],
    differences: [
      'Midlands 901 follows the federal authentication rule, with examples like handwriting, voice, and distinctive characteristics. Utah replaces all of it with one sentence: no witness may deny the authenticity of complete, unaltered case material.',
      'Midlands keeps Rules 902 (self-authentication) and 1001 to 1008 (originals, summaries). Utah keeps only 1003 on duplicates.',
    ],
    realWorld: [
      'In real court, authentication is a real hurdle: the proponent must produce evidence sufficient to support a finding that the item is what it claims to be (Federal Rule 901), and the "best evidence" rule (Federal Rule 1002) often requires the original to prove a writing\'s contents.',
      'Real trials often resolve authentication before trial through stipulations or requests for admission. Utah takes care of it by rule.',
    ],
    objectionIds: ['lack_foundation', 'personal_knowledge'],
    battle: { examType: 'DIRECT', witness: 'RANDOM' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'leading',
    title: 'Leading Questions',
    rules: ['611(c)', '4.13'],
    summary: 'On direct and redirect, don\'t suggest the answer. On cross and recross, leading is expected.',
    explanation: [
      'A leading question suggests the answer the examiner wants, often a yes-or-no question that supplies the fact. Rule 611(c) says leading questions should not be used on direct or redirect except as necessary to develop the testimony, and ordinarily the court should allow them on cross and recross. Competition Rule 4.13(7) repeats the objection and says it applies to direct examination only.',
      'Direct questions should be open: who, what, where, when, why, how, describe, explain. The fact should come from the witness.',
      'The main exception is preliminary, non-substantive matters: "You\'re a nurse at St. Mark\'s, correct?" is fine to move things along. Once you reach disputed facts, stop leading.',
      'Utah has no hostile-witness exception in its text. It rarely matters, because in Utah mock trial each team calls only its own three witnesses (Competition Rule 4.10), so you never call the other side\'s witness on direct.',
      'A question isn\'t leading just because it can be answered yes or no. "Did you see anyone in the hallway?" doesn\'t suggest which answer is wanted. "You saw the defendant in the hallway, didn\'t you?" does.',
    ],
    test: [
      'Is this direct or redirect? If not, leading is fine.',
      'Does the question supply the fact or signal the wanted answer?',
      'Is it preliminary or non-substantive background? That\'s allowed.',
    ],
    sayIt: [
      'Objection, Your Honor, counsel is leading the witness.',
      'Objection, leading, Rule 611(c).',
    ],
    respond: [
      '"It\'s preliminary, Your Honor, to move things along."',
      '"The question doesn\'t suggest an answer. It could be answered either way."',
      'Or just rephrase: "I\'ll rephrase. What, if anything, did you see in the hallway?"',
    ],
    examples: [
      { setup: 'Arson case. Prosecution\'s eyewitness on direct.', q: 'The person you saw was wearing a red hoodie, wasn\'t he?', verdict: 'Objectionable', why: 'On direct, the question supplies the key identifying detail.' },
      { setup: 'Same witness.', q: 'What was the person wearing?', a: 'A red hoodie and jeans.', verdict: 'Proper', why: 'Open question; the fact comes from the witness.' },
      { setup: 'Same witness, on direct.', q: 'You\'re a junior at the university, right?', verdict: 'Proper', why: 'Preliminary, non-substantive background.' },
      { setup: 'Same witness, now on cross.', q: 'It was dark outside, wasn\'t it?', verdict: 'Proper', why: 'Leading is ordinarily allowed on cross under 611(c).' },
    ],
    pitfalls: [
      'Objecting to leading on cross. Leading is expected there.',
      'Objecting to background leading. Judges find it fussy.',
      'On direct, adding "correct?" or "right?" to statements without noticing.',
    ],
    differences: [
      'Midlands 611(c) allows leading "when a party calls a hostile witness, an adverse party, or a witness identified with an adverse party." Utah has no such exception, but Utah teams never call the other side\'s witnesses anyway.',
      'Utah expressly names redirect (no leading) and recross (leading allowed). Midlands speaks only of direct and cross, though judges apply it the same way.',
    ],
    realWorld: [
      'Federal Rule 611(c) matches Midlands, including leading a hostile witness or adverse party. In real trials, calling the opposing party as your own witness happens regularly.',
    ],
    objectionIds: ['leading'],
    battle: { examType: 'DIRECT', witness: 'RANDOM' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'argumentative',
    title: 'Argumentative and Other Form Objections',
    rules: ['611(a)', '4.13'],
    summary: 'Counsel may not argue with, badger, or make legal arguments through the witness. Utah lists the form objections in Competition Rule 4.13.',
    explanation: [
      'Rule 611(a) says the court shall not permit argumentative or unduly repetitive examinations, and examination must proceed in question-and-answer form. Competition Rule 4.13(1) adds: an attorney shall not ask argumentative questions.',
      'The Handbook names three flavors. Badgering: pressing, pointing, accusing the witness of lying. Arguing with the witness: commenting on answers ("There\'s no way you could have seen that!"). Legal argument: packing your closing into a question ("So you assumed the risk, didn\'t you?").',
      'Hard questions are not argumentative. A cross-examiner can be firm and keep asking until the witness answers. The line is crossed when the question stops seeking facts and starts arguing about what they mean.',
      'Competition Rule 4.13 lists the other form objections you should know with this one: compound (two questions in one), narrative (too broad, or a witness who keeps going), asked and answered, non-responsive answer, and assuming facts not in evidence. Each has its own page under Rule 4.13.',
    ],
    test: [
      'Is counsel seeking a fact, or arguing about what the facts mean?',
      'Is counsel commenting on an answer rather than asking a question?',
      'Is counsel pressing the witness with tone or posture rather than questions?',
      'Is it really a different form problem (compound, narrative, assumes facts)?',
    ],
    sayIt: [
      'Objection, Your Honor, argumentative. Counsel is badgering the witness.',
      'Objection, counsel is arguing with the witness. I ask that the comment be struck and counsel proceed by question and answer.',
      'Objection, Your Honor, the question is essentially a legal argument.',
    ],
    respond: [
      '"Asking hard questions isn\'t badgering, Your Honor. The witness hasn\'t answered."',
      '"I\'m not making a legal argument. I\'m asking what she knew at the time."',
      'Rephrase into one short fact question and move on.',
    ],
    examples: [
      { setup: 'Excessive force case. Officer on cross.', q: 'You didn\'t need to use pepper spray on a fifteen-year-old, did you?', verdict: 'Close call', why: 'It asks the witness to accept counsel\'s conclusion, which leans argumentative. A judge may allow it as a pointed cross question. Breaking it into facts ("He had his hands at his sides? He was ten feet away?") is stronger and safer.' },
      { setup: 'Same officer.', q: 'You said he reached for the backpack.', a: 'He did.', verdict: 'Proper', why: 'A leading cross question seeking a fact.' },
      { setup: 'Same officer.', q: 'Come on, Officer. Nobody believes he was a threat to you!', verdict: 'Objectionable', why: 'Counsel is commenting and arguing, not asking.' },
      { setup: 'Same officer.', q: 'You arrived at 2:15, and you saw the backpack, and you called for backup?', verdict: 'Objectionable', why: 'Compound (Competition Rule 4.13(9)). Three facts in one question make the answer unclear.' },
    ],
    pitfalls: [
      'Objecting to every tough cross question.',
      'Arguing with the witness when an answer frustrates you. Save it for closing.',
      'Forgetting that the non-responsive objection belongs to the examining attorney, and that the Handbook says to use it only after repeated evasions.',
    ],
    differences: [
      'Midlands covers these through Rule 611(a) and the judge\'s control. Utah lists them in Competition Rule 4.13 as named objections, so cite 4.13 by number when it helps.',
      'Utah\'s one-attorney rule (4.13) says only the attorney who directs a witness objects during that witness\'s cross, and only the cross-examiner objects during that witness\'s direct.',
    ],
    realWorld: [
      'Federal Rule 611(a) gives judges the same control, aimed at protecting witnesses from harassment or undue embarrassment. "Argumentative" and "compound" are common-law objections recognized in every court.',
    ],
    objectionIds: ['argumentative', 'compound', 'asked_answered', 'narrative', 'assumes_facts'],
    battle: { examType: 'CROSS', witness: 'RANDOM' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'hearsay',
    title: 'Hearsay',
    rules: ['801', '802', '803', '804', '805'],
    summary: 'An out-of-court statement offered to prove it is true is hearsay, unless it is a prior statement in this proceeding, an opposing party\'s statement, or fits one of Utah\'s few exceptions.',
    explanation: [
      'Rule 801(c) defines hearsay as a statement the declarant does not make while testifying at the current trial, offered to prove the truth of what it asserts. Rule 802 keeps hearsay out unless a rule lets it in. The Handbook stresses that under the current rules it does not matter whether the person who made the statement is in court.',
      'The truth question is where most arguments are won. The same words can be hearsay or not depending on why they are offered. The Handbook\'s example: "Mama Bear yelled, \'Goldilocks is in our house!\'" is hearsay if offered to prove Goldilocks was there, but not if offered to show Mama Bear knew who Goldilocks was. Other common non-truth purposes: effect on the listener, notice, verbal acts like threats or contract terms, and questions or commands.',
      'Rule 801(d) defines two kinds of statements as not hearsay at all. First, 801(d)(1): a prior statement under oath or given in writing in the current proceeding. In practice this means the witness statements in the case packet are not hearsay, and statements in them can be offered for their truth. Second, 801(d)(2): a statement of an opposing party (the plaintiff in a civil case, or the defendant), or the party\'s agent or employee acting on the party\'s behalf.',
      'Utah has a short list of exceptions in Rule 803: excited utterance (b), then-existing mental, emotional, or physical condition (c), statements for medical diagnosis or treatment (d), business records (f), learned treatises called to an expert\'s attention on cross if the expert accepts them as reliable (h), and a judgment of conviction used to impeach (j). There is no present sense impression, no recorded recollection, and no public records exception.',
      'Rule 804(b) adds former testimony, dying declarations, statements against interest, family history, and forfeiture by wrongdoing, but only when the declarant is "unavailable." Utah doesn\'t define unavailable (it skips 804(a)), so expect argument about it.',
      'Watch for layers. A police report quoting a witness is hearsay within hearsay; under Rule 805 each layer needs its own exclusion or exception.',
    ],
    test: [
      'Is there a statement (an intended assertion) made outside this trial\'s testimony?',
      'What is it offered to prove? If not its truth, it isn\'t hearsay.',
      'Is it in a witness statement or other sworn or written statement in this proceeding? Then 801(d)(1) says it isn\'t hearsay.',
      'Was it said by the opposing party, or their agent or employee on their behalf? Then 801(d)(2).',
      'Does an 803 exception fit? Check each element.',
      'Is the declarant unavailable? Then check 804(b).',
      'More than one layer? Each needs its own way in (805).',
    ],
    sayIt: [
      'Objection, Your Honor, hearsay. The witness is repeating what her roommate told her, offered to prove the defendant was at the dorm.',
      'Objection, this question calls for hearsay. May I be heard further? (The Handbook\'s form when the problem isn\'t obvious yet.)',
      'Objection, hearsay within hearsay, Rule 805.',
      'Objection, Your Honor, move to strike. The witness\'s answer contained hearsay.',
    ],
    respond: [
      'Not for the truth: "It\'s offered to show why she called 911, Your Honor, not that it was true."',
      'Opposing party: "It\'s the defendant\'s own statement, Rule 801(d)(2)."',
      'Witness statement: "This is from Mr. Hill\'s witness statement, a written statement in this proceeding. Rule 801(d)(1)."',
      'Name the exception and walk its elements: "Excited utterance, 803(b). She had just escaped the fire and was screaming when she said it."',
    ],
    examples: [
      { setup: 'Arson case. Firefighter on direct.', q: 'What did the student say when you reached her?', a: 'She was sobbing and shouting, "He set it! The guy in the hoodie set it!"', verdict: 'Close call', why: 'Hearsay if offered for its truth, but it likely fits excited utterance under 803(b) if counsel shows she was still under the stress of escaping the fire. Lay that foundation.' },
      { setup: 'Café case. Prosecution investigator on direct.', q: 'What did the defendant tell you when you interviewed him?', a: 'He said, "If she stole from me, she got what she deserved."', verdict: 'Proper', why: 'The defendant\'s own statement offered against him is not hearsay under 801(d)(2).' },
      { setup: 'Same case. Defense witness on cross.', q: 'In your witness statement, you wrote that you saw the defendant leave at 9:00 p.m., didn\'t you?', a: 'Yes.', verdict: 'Proper', why: 'A written statement given in this proceeding is not hearsay under Utah 801(d)(1), so it can come in for its truth, not just to impeach.' },
      { setup: 'Excessive force case. Plaintiff\'s parent on direct.', q: 'What did the vice principal tell you about the incident?', a: 'That the officer sprayed him for no reason.', verdict: 'Objectionable', why: 'Offered for its truth, and no exception fits. Unless the vice principal counts as an agent of the opposing party acting on its behalf (argue 801(d)(2) if the school district is a party), it\'s out.' },
      { setup: 'Café case. Waiter on direct.', q: 'What did the victim say when she came in that morning?', a: 'She said, "I\'m terrified of Lex. I owe him everything."', verdict: 'Close call', why: '"I\'m terrified" is a then-existing emotional condition under 803(c). "I owe him everything" is a statement of a fact remembered or believed, which 803(c) excludes if offered to prove the debt.' },
    ],
    pitfalls: [
      'Forgetting 801(d)(1). Witness statements in the packet are not hearsay in Utah; you can use them for their truth.',
      'Reaching for exceptions Utah doesn\'t have: present sense impression, recorded recollection, public records, the residual exception.',
      'Objecting to every "he said." Ask why it\'s offered first.',
      'Missing the second layer in reports and texts.',
    ],
    differences: [
      'Midlands 801(d)(1) treats a testifying witness\'s prior statement as non-hearsay only if it is inconsistent and given under penalty of perjury, consistent and offered to rebut fabrication, or an identification. Utah\'s 801(d)(1) covers any prior statement under oath or in writing in the current proceeding, which sweeps in every witness statement in the packet.',
      'Midlands 801(d)(2) has five branches, including adopted statements, authorized statements, and coconspirators. Utah covers the party\'s own statements and statements of its agent or employee acting on its behalf.',
      'Midlands 803 includes present sense impression, recorded recollection, public records, and many more. Utah keeps six exceptions, lettered (b), (c), (d), (f), (h), and (j).',
      'Midlands 804(a) defines unavailability (privilege, refusal, lack of memory, death or illness, absence), with a comment that choosing not to call a witness isn\'t procuring unavailability. Utah skips 804(a).',
      'Midlands includes 806 (attacking a declarant\'s credibility). Utah skips it. Neither rulebook has the residual exception (807).',
    ],
    realWorld: [
      'In federal court, a witness\'s prior statement is non-hearsay only in the narrow situations listed in 801(d)(1). Since December 1, 2026, the federal rule no longer requires a prior inconsistent statement to have been under oath, but the statement still has to be inconsistent with the witness\'s testimony. Utah\'s rule is far broader than either.',
      'Federal Rule 803 has more than twenty exceptions, and Rule 807 admits trustworthy hearsay that fits none of them.',
      'In real criminal trials, the Confrontation Clause (Crawford v. Washington, 2004) also bars testimonial hearsay against a defendant unless the declarant can be cross-examined.',
    ],
    objectionIds: ['hearsay'],
    battle: { examType: 'DIRECT', witness: 'POLICE' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'invention',
    title: 'Invention of Fact (Unfair Extrapolation)',
    rules: ['614', '2.3', '2.4'],
    summary: 'Witnesses are bound by their statements. On direct, a witness may not add a new fact that could affect the outcome. Utah-specific, and objectionable only on direct.',
    explanation: [
      'Mock trial witnesses are bound by their witness statements (Competition Rules 2.3 and 4.18). Fair extrapolations, meaning reasonable inferences from the statement, are allowed. Unfair extrapolations add a material fact that affects the merits (Rule 2.4).',
      'Rule 614(a) is the objection: on direct, a witness may not give a fact that is both not in their statement and likely to affect the outcome. The Handbook\'s example: a statement says "the place was a mess, there were toys everywhere," and on direct the witness adds that the defendant burned the sofa and flooded the bathroom. Point the judge to the exact line in the statement.',
      'On cross, you can\'t make this objection. Rule 614(b) says a witness asked about something not in their statement must answer consistently with it, without materially changing their testimony, or may say "I don\'t know." If the witness contradicts their statement on cross, impeach them with it (608(a)(3)) and argue it in closing.',
      'A witness is not bound by other witnesses\' statements (Rule 2.3), and witnesses are sequestered, so they can\'t respond to each other\'s testimony (Rule 4.8).',
      'Judges have four possible rulings (Rule 2.4): no extrapolation occurred, an unfair extrapolation occurred, the extrapolation was fair, or the ruling is taken under advisement. The presiding judge\'s ruling is final.',
    ],
    test: [
      'Is this direct examination? If not, impeach instead of objecting.',
      'Is the fact in the witness\'s statement or a reasonable inference from it?',
      'If not, is it material: could it affect the outcome?',
      'Can you point to the line in the statement that shows the difference?',
    ],
    sayIt: [
      'Objection, Your Honor, the witness is creating a material fact not in the record. On line 35 of her statement she says only that the door was unlocked.',
      'Objection, invention of fact, Rule 614 and Competition Rule 2.4. Nothing in the statement says he saw a lighter.',
    ],
    respond: [
      '"The fact is in line 12 of the statement, Your Honor."',
      '"It\'s a fair inference from the statement, which says she worked there every night."',
      '"The detail is not material, Your Honor. It doesn\'t affect the outcome." (The Handbook\'s example: a witness inventing a middle name.)',
    ],
    examples: [
      { setup: 'Arson case. Eyewitness on direct. Her statement says she saw "someone in a dark hoodie" walking away.', q: 'What did you see?', a: 'I saw Alex Buckley running from the building holding a gas can.', verdict: 'Objectionable', why: 'The name and the gas can are material facts not in her statement. Object under 614(a) and point to the line.' },
      { setup: 'Same witness. Statement says she was "studying late."', q: 'What were you studying?', a: 'Chemistry, for a midterm.', verdict: 'Proper', why: 'A neutral detail that doesn\'t affect the merits. At most a fair extrapolation.' },
      { setup: 'Same witness, now on cross.', a: 'Actually, I got a clear look at his face.', verdict: 'Close call', why: 'You can\'t object to invention on cross. Impeach her with her statement under 608(a)(3), which says she only saw someone from behind, and argue it in closing.' },
    ],
    pitfalls: [
      'Objecting on cross. The remedy there is impeachment.',
      'Objecting to trivial details. The fact must be likely to affect the outcome.',
      'Not having the line number ready.',
      'Confusing it with lack of personal knowledge (Rule 602), which is a different problem.',
    ],
    differences: [
      'AMTA handles unfair extrapolation in its competition rulebook, not in the Midlands rules of evidence. Utah puts it in both: Rule 614 of the evidence rules and Competition Rules 2.3 and 2.4.',
      'Midlands uses the number 614 for a different rule: the court may not call or question witnesses.',
      'The Utah Handbook calls this objection "Rule 616" in one place. The rules themselves number it 614. Cite 614.',
    ],
    realWorld: [
      'Real witnesses aren\'t bound by a script. They can testify to anything they know, and inconsistencies with earlier statements are handled by impeachment. This objection exists only in mock trial.',
    ],
    objectionIds: ['unfair_extrapolation'],
    battle: { examType: 'DIRECT', witness: 'RANDOM' },
  },
];

export const UTAH_TOPIC_BY_ID = Object.fromEntries(UTAH_TOPICS.map(t => [t.id, t]));
