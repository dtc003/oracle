import { TopicLesson } from './types';

/**
 * The nine core objections, written in depth. DRAFT: pending coach review.
 * "Real courtrooms" notes compare Midlands to the Federal Rules of Evidence as of December 2026.
 */
export const TOPICS: TopicLesson[] = [
  /* ------------------------------------------------------------ */
  {
    id: 'relevance',
    title: 'Relevance',
    rules: ['401', '402'],
    summary: 'Evidence has to make a fact that matters to the case more or less likely. If it does nothing for any fact of consequence, it stays out.',
    explanation: [
      'Relevance is the gate every piece of evidence walks through first. Rule 401 sets a deliberately low bar: evidence is relevant if it has any tendency to make a fact more or less probable, and that fact is of consequence to the case. "Any tendency" means a small nudge is enough. The evidence does not have to prove the point, or even make it likely; it only has to move the needle.',
      'The second half of the test does the real work. A "fact of consequence" is one that matters under the claims, charges, and defenses in this case: an element of negligence, the identity of the robber, a witness\'s credibility, the damages. Evidence that makes some fact more likely is still irrelevant if that fact does not matter to anything the jury has to decide.',
      'Rule 402 is the consequence: relevant evidence comes in unless something else keeps it out (another rule, the Constitution, or another Midlands rule), and irrelevant evidence never comes in. That is why relevance is rarely the strongest objection on its own. Most evidence clears the low bar, and the fight then moves to Rule 403 or a specific exclusion like 404 or 802.',
      'Midlands adds a mock-trial twist in the comment to Rule 402: relevant evidence is limited to what is in, or can be reasonably inferred from, the case materials. A witness who invents a material fact is not just giving irrelevant testimony. That is unfair extrapolation under the AMTA Rulebook, a separate objection covered on its own page.',
    ],
    test: [
      'What fact is this evidence offered to prove? Make the proponent name it.',
      'Does that fact matter to a claim, charge, defense, damages, or a witness\'s credibility?',
      'Does the evidence make that fact even slightly more or less likely?',
      'If yes to both, it is relevant. Your better objection is probably 403 or a specific rule.',
    ],
    sayIt: [
      'Objection, Your Honor, relevance. Whether the defendant owns a boat has no bearing on whether she ran the red light. Rule 401.',
      'Objection, relevance, Rule 402. Counsel is asking about the witness\'s college major, which has nothing to do with what he saw that night.',
    ],
    respond: [
      'Name the fact of consequence and connect the dots in one sentence: "Your Honor, it goes to motive: the debt gave him a reason to want the business to fail."',
      'Point to credibility. Bias, interest, and ability to perceive are always facts of consequence: "It goes to her ability to see the intersection."',
      'If the link comes later, say so and ask for conditional admission under Rule 104(b): "I\'ll connect it up with the next witness, Your Honor."',
      'Point to the pleadings. Under Thomas v. Davis, a fact a party alleged or denied stays in play at trial.',
    ],
    examples: [
      { setup: 'Car accident case. Plaintiff on direct.', q: 'What did you have for breakfast that morning?', a: 'Oatmeal and coffee.', verdict: 'Objectionable', why: 'Nothing about breakfast bears on fault, injury, or damages. Unless counsel can tie it to something (say, the defendant claims the plaintiff was drowsy), it is irrelevant.' },
      { setup: 'Same case. Plaintiff on direct.', q: 'How many cups of coffee had you had?', a: 'Two.', verdict: 'Close call', why: 'Standing alone it looks irrelevant. But if the defense theory is that the plaintiff was jittery or distracted, alertness becomes a fact of consequence and this clears 401\'s low bar.' },
      { setup: 'Theft case. Store manager on direct.', q: 'Did the defendant owe the store money at the time?', a: 'Yes, about four thousand dollars.', verdict: 'Proper', why: 'The debt is evidence of motive, which makes the theft more probable. That is classic relevance. Any argument against it belongs under 403 or 404(b), not 401.' },
      { setup: 'Negligence case. Defense expert on cross.', q: 'You are being paid $400 an hour for your testimony today?', a: 'That\'s my standard rate.', verdict: 'Proper', why: 'Bias and financial interest always go to credibility, and credibility is always of consequence.' },
    ],
    pitfalls: [
      'Objecting to relevance when your real complaint is prejudice. If the evidence matters but is inflammatory, say 403.',
      'Forgetting credibility. Questions about bias, memory, or eyesight are relevant even when they look off-topic.',
      'Using relevance to keep out a fact your own side pleaded. Thomas v. Davis says you cannot do that at trial.',
      'Making a speech. "Relevance, Your Honor" plus one sentence is enough; the burden is on the proponent to connect it.',
    ],
    realWorld: [
      'Federal Rules 401 and 402 read almost word for word like Midlands, so the test is the same.',
      'In real trials relevance is often argued at a sidebar or in a pretrial motion in limine, not by shouting objections in front of the jury. In mock trial everything happens live, so short, clean relevance objections matter more.',
      'Real courts have no "case materials" limit. A real witness can testify to anything they know. The Midlands comment to Rule 402 and AMTA\'s unfair extrapolation rule exist only because mock trial witnesses are confined to the case packet.',
    ],
    caseLaw: [
      { id: 'thomas2001', why: 'A party cannot block otherwise admissible evidence on a point it pleaded by saying it no longer contests that point. Relevance is measured against the pleadings.' },
      { id: 'herrera2005', why: 'A fact admitted in the answer is not irrelevant or moot just because it is undisputed if it would help the jury.' },
      { id: 'karan2004', why: 'In a bifurcated liability-only phase, judges should apply 401 and 403 strictly to evidence that relates only to damages.' },
      { id: 'kim1993', why: 'Industry standards and community customs are relevant to reasonableness, but not dispositive.' },
      { id: 'pandya2003', why: 'A defendant\'s internal policies, and whether it followed them, are relevant but not dispositive.' },
      { id: 'behm2017', why: 'A traffic citation can be relevant to negligence in some cases, but it does not equal negligence.' },
      { id: 'guerra2002', why: 'Circumstantial evidence counts as much as direct evidence. Relevance does not require an eyewitness.' },
    ],
    objectionIds: ['relevance'],
    battle: { examType: 'DIRECT', witness: 'RANDOM' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'prejudice',
    title: 'Unfair Prejudice (Rule 403)',
    rules: ['403'],
    summary: 'Relevant evidence can still be excluded if its value is substantially outweighed by unfair prejudice, confusion, misleading the jury, or wasted time.',
    explanation: [
      'Rule 403 is the balancing test that sits on top of relevance. The judge weighs the evidence\'s probative value (how much it actually helps prove something) against six dangers: unfair prejudice, confusing the issues, misleading the jury, undue delay, wasting time, and needlessly cumulative evidence.',
      'Two words in the rule decide most arguments. First, "unfair." All good evidence prejudices the other side; that is the point of evidence. Prejudice is unfair when it invites the jury to decide on an improper basis, such as emotion, disgust, sympathy, or a general sense that someone is a bad person. Second, "substantially outweighed." The scale is tilted toward admission. A tie, or even a modest imbalance, means the evidence comes in.',
      'Because 403 is discretionary ("the court may exclude"), it is the objection where the quality of your argument matters most. Tell the judge exactly what the improper use is, why the jury will be tempted to make it, and why the proponent does not need this particular evidence to make the point. Availability of less prejudicial alternatives (a stipulation, a less graphic photo, a summary) is often the winning argument.',
      'In mock trial, 403 also polices theatrics: a witness repeating the same emotional point five times (cumulative), a detour into side issues (confusing the issues), or a dramatic description far beyond what the case materials support.',
    ],
    test: [
      'Name the specific danger: unfair prejudice, confusion, misleading, delay, waste of time, or cumulative.',
      'How much does this evidence actually add? Is the point disputed? Is there another way to prove it?',
      'Is the danger an improper basis for decision (emotion, character, a side issue), not just harm to your case?',
      'Is the danger substantially greater than the value? If it is close, expect to lose.',
    ],
    sayIt: [
      'Objection, Rule 403. The autopsy photos add nothing to the cause of death, which the defense has stipulated, and their only effect is to inflame the jury.',
      'Objection, cumulative under 403. This is the third witness to describe the plaintiff\'s pain in the same terms.',
      'Objection, 403, confusing the issues. Counsel is retrying the defendant\'s divorce, which has nothing to do with this contract.',
    ],
    respond: [
      'Stress probative value: the point is disputed, central, and this is the best evidence of it.',
      'Show the prejudice is fair: "It\'s damaging because it\'s true, not because it\'s inflammatory."',
      'Offer to limit it: fewer details, one photo instead of five, move on after one answer.',
      'Remind the judge of the standard: "Substantially outweighed, Your Honor. The rule favors admission."',
    ],
    examples: [
      { setup: 'Assault case. Officer on direct.', q: 'Describe the victim\'s injuries.', a: 'He had a broken nose and two black eyes, and there was blood all over his shirt.', verdict: 'Proper', why: 'The injuries prove the elements of assault. The description is vivid but accurate and not dwelled on, so its value is not substantially outweighed.' },
      { setup: 'Same case. Victim\'s mother on direct.', q: 'How did you feel when you saw your son in the hospital?', a: 'I cried for days. I still can\'t sleep. Nobody should see their child like that.', verdict: 'Objectionable', why: 'The mother\'s grief does not prove anything about who threw the punch. It invites a sympathy verdict: unfair prejudice that substantially outweighs very little value.' },
      { setup: 'Products case. Plaintiff\'s expert on direct, after two other witnesses described the same defect.', q: 'Can you describe the crack in the bracket again for the jury?', verdict: 'Close call', why: 'Cumulative evidence can be excluded, but the expert may be adding analysis. If she only repeats what the jury has heard, 403 cumulative is strong.' },
      { setup: 'Negligence case. Defendant on cross.', q: 'You were cited for reckless driving after this crash, weren\'t you?', verdict: 'Close call', why: 'Under Estate of Behm, a citation can be relevant but does not equal negligence. The defense can argue the jury will treat it as a verdict already reached (misleading). Expect argument on both sides.' },
    ],
    pitfalls: [
      'Calling evidence "prejudicial" without saying why it is unfairly so. Judges hear "it hurts my case" and overrule.',
      'Forgetting that the balance favors admission. You need "substantially outweighed," not just "outweighed."',
      'Using 403 when a specific rule fits better. Character evidence is 404, settlement offers 408, insurance 411. Cite the specific rule first and add 403 as backup.',
    ],
    realWorld: [
      'Federal Rule 403 is identical to Midlands.',
      'Real courts often handle 403 fights before trial in motions in limine, and judges get wide discretion: appeals courts rarely reverse a 403 call.',
      'Real courts can give a limiting instruction under Federal Rule 105, telling the jury to use evidence only for a proper purpose. That is often what tips a close 403 call toward admission. Midlands omits Rule 105, so mock judges may not have that tool, which can make 403 exclusion arguments stronger in competition.',
      'Real lawyers frequently offer to stipulate to a fact to keep out inflammatory proof of it. The U.S. Supreme Court held in Old Chief v. United States (1997) that refusing such an offer can make the evidence excludable under 403 in some situations.',
    ],
    caseLaw: [
      { id: 'karan2004', why: 'In a liability-only phase, judges should be especially vigilant applying 401 and 403 to evidence that bears only on damages.' },
      { id: 'behm2017', why: 'A citation does not equal negligence, so offering it as if it did risks misleading the jury.' },
    ],
    objectionIds: ['unfair_prejudice'],
    battle: { examType: 'DIRECT', witness: 'RANDOM' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'character',
    title: 'Character Evidence',
    rules: ['404', '405', '608', '609'],
    summary: 'You cannot prove someone acted a certain way this time because of the kind of person they are, except in narrow situations and only in the right form.',
    explanation: [
      'Rule 404 bans the propensity inference: "He\'s a violent person, so he probably started the fight." The law worries that juries overvalue character and punish people for who they are rather than what they did. Rule 404(a)(1) bans character traits used this way, and 404(b)(1) bans other crimes, wrongs, or acts used to show that character.',
      'Learn the exceptions as a map. In a criminal case (404(a)(2)): the defendant may offer their own pertinent trait (peacefulness in an assault case, honesty in a fraud case), and then the prosecution may rebut. The defendant may offer the alleged victim\'s pertinent trait, which opens the door to rebuttal and to evidence of the defendant\'s same trait. In a homicide where the defense says the victim was the first aggressor, the prosecution may show the victim\'s peacefulness. For any witness (404(a)(3)), character for truthfulness can come in under Rules 607 to 609.',
      'Rule 404(b)(2) is the other big door: prior acts can come in for a non-character purpose such as motive, opportunity, intent, preparation, plan, knowledge, identity, absence of mistake, or lack of accident. The question is always whether the reasoning runs through character ("he did it before, so he\'s the type") or around it ("he used the same unusual tool both times, which identifies him").',
      'Rule 405 controls the form. When character is admissible, prove it by reputation ("he\'s known in the community as peaceful") or opinion ("in my opinion, she\'s honest"). Specific instances are allowed only on cross of a character witness, or when character is itself an element of a claim or defense (for example, negligent entrustment or defamation where truth is a defense).',
      'Midlands adds competition procedure. A criminal defendant who wants to offer their own or the victim\'s pertinent trait must give written notice at the Captains\' Meeting, and the prosecution then may offer character evidence in its case-in-chief. The prosecution must give written notice before witness selection to use 404(b) evidence. If notice was not given, that is an objection in itself.',
    ],
    test: [
      'Is the evidence about the kind of person someone is, or about a past act?',
      'Is it offered to show they acted the same way this time? If so, it is banned unless an exception applies.',
      'Exception? Criminal defendant\'s own trait, victim\'s trait, first aggressor, or witness truthfulness (607 to 609). Was the Captains\' Meeting notice given?',
      'Non-character purpose under 404(b)(2)? Name it and check that the reasoning avoids propensity.',
      'If admissible, is it in the right form? Reputation or opinion on direct; specific acts only on cross or when character is an element.',
    ],
    sayIt: [
      'Objection, improper character evidence, Rule 404(a)(1). Counsel is offering the defendant\'s temper to show he acted in conformity with it that night.',
      'Objection, 404(b). The prior shoplifting is offered only to show she\'s a thief.',
      'Objection, improper form, Rule 405(a). On direct, a character witness may give reputation or opinion, not specific instances.',
      'Objection, Your Honor. No 404(a)(2) notice was given at the Captains\' Meeting.',
    ],
    respond: [
      'Identify a non-character purpose and walk the chain without propensity: "It shows knowledge. He\'d seen the same warning label at his last job, so he knew the risk."',
      'Point to the exception: "The defendant opened the door by offering evidence of his peacefulness; we may rebut."',
      'Fix the form: "I\'ll rephrase, Your Honor. Ms. Lee, do you have an opinion about the defendant\'s honesty?"',
      'Argue it\'s not character at all: habit under Rule 406, or an act that is part of the event itself.',
    ],
    examples: [
      { setup: 'Assault case. Prosecution calls defendant\'s coworker.', q: 'Has the defendant gotten into fights before?', a: 'Twice that I know of, both at work.', verdict: 'Objectionable', why: 'Classic propensity: prior fights offered to show he fights. The prosecution cannot open with the defendant\'s character (404(a)(1), 404(b)(1)).' },
      { setup: 'Same case. Defense calls the defendant\'s pastor, with notice given.', q: 'Do you have an opinion about the defendant\'s character for peacefulness?', a: 'Yes. In my opinion he is a peaceful, gentle man.', verdict: 'Proper', why: 'A criminal defendant may offer his own pertinent trait (404(a)(2)(A)), in opinion form (405(a)), with notice given.' },
      { setup: 'Same pastor, now on cross by the prosecution.', q: 'Pastor, were you aware the defendant was arrested for a bar fight last spring?', verdict: 'Proper', why: 'On cross of a character witness, the court may allow inquiry into relevant specific instances (405(a)). It tests the basis for the opinion. A good-faith basis in the case materials is required.' },
      { setup: 'Burglary case. Detective on direct.', q: 'How did the earlier break-in at the Elm Street shop happen?', a: 'Someone drilled out the lock cylinder with a hollow bit and left the drill shavings in a neat pile, same as here.', verdict: 'Close call', why: 'Offered as a signature method to prove identity under 404(b)(2), not propensity. Strong if the method is truly distinctive and the defendant is linked to the earlier act; objectionable if it is just "he\'s burgled before." Check notice.' },
      { setup: 'Same pastor on direct.', q: 'Tell the jury about a time the defendant showed his peaceful nature.', a: 'Last year he broke up a fight at the church picnic instead of joining in.', verdict: 'Objectionable', why: 'Wrong form. Specific instances are not allowed on direct unless character is an element (405(b)). Rephrase to reputation or opinion.' },
    ],
    pitfalls: [
      'Forgetting that the defendant controls the door in a criminal case. The prosecution cannot go first with the defendant\'s character.',
      'Treating 404(b) as a list to recite. "Intent!" is not enough. Explain how the act proves intent without passing through propensity.',
      'Mixing up 404 and 608. 404 is about acting in conformity on the occasion in dispute. 608 is about whether a witness is telling the truth on the stand.',
      'Missing the form objection under 405. Even admissible character evidence can come in wrong.',
      'Ignoring the Midlands notice requirements, which have no equivalent drama in real trials.',
    ],
    realWorld: [
      'Federal Rules 404 and 405 match Midlands on substance. The notice rules differ: real federal prosecutors must give reasonable written notice of 404(b) evidence before trial, stating the permitted purpose and the reasoning behind it (Federal Rule 404(b)(3), amended 2020). Captains\' Meeting notice is purely a mock trial device that replaces rebuttal witnesses.',
      'Federal Rule 404(a)(2)(B) makes the victim-character exception "subject to the limitations in Rule 412," the rape shield rule. Midlands omits Rule 412 entirely, along with Rules 413 to 415, which in real federal sexual assault and child molestation cases allow propensity evidence that 404 would otherwise ban.',
      'Many real judges also give a limiting instruction under Federal Rule 105 when 404(b) evidence comes in. Midlands omits Rule 105.',
      'Real courts often require the proponent of 404(b) evidence to show the jury could reasonably find the other act happened (Huddleston v. United States, 1988), then run a 403 balance. Expect mock judges to borrow this reasoning informally.',
    ],
    objectionIds: ['character', 'character_method'],
    battle: { examType: 'DIRECT', witness: 'CHARACTER' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'speculation',
    title: 'Speculation',
    rules: ['602', '701'],
    summary: 'A witness may testify only to what they perceived. Questions that ask for guesses about others\' thoughts, what might have happened, or things the witness never saw call for speculation.',
    explanation: [
      '"Calls for speculation" is not a rule number; it is shorthand for Rule 602 (personal knowledge) and, for opinions, Rule 701 (lay opinion must be rationally based on perception). A lay witness is there to report what they saw, heard, smelled, felt, and did. When the question pushes them past that, into guesses, the testimony has no foundation.',
      'The classic speculation questions ask about other people\'s minds ("Why do you think he left?"), hypotheticals ("What would have happened if the light had been red?"), and events the witness did not perceive ("What was going on in the kitchen while you were outside?").',
      'Not every inference is speculation. Rule 701 lets lay witnesses give opinions rationally based on what they perceived: that someone seemed angry, that a car was going fast, that a man looked drunk. The line is whether the witness is drawing an ordinary inference from what they observed, or filling a gap in their knowledge with a guess.',
      'Timing matters. Speculation is usually an objection to the question, made before the answer. If the witness volunteers a guess, object and move to strike the answer.',
    ],
    test: [
      'Does the question ask about something the witness personally perceived?',
      'Is it about another person\'s thoughts, motives, or knowledge? The witness can describe what that person said or did, not what they were thinking.',
      'Is it a hypothetical ("what would", "what if", "could it have")? Lay witnesses don\'t answer those; experts sometimes can.',
      'If it is an opinion, is it a normal inference from things the witness saw or heard (Rule 701)?',
    ],
    sayIt: [
      'Objection, calls for speculation, Rule 602. The witness cannot know what the driver was thinking.',
      'Objection, speculation. Counsel is asking a lay witness a hypothetical.',
      'Objection, lack of personal knowledge, 602. The witness was outside when this happened. Move to strike the answer.',
    ],
    respond: [
      'Show the perception: "She watched him for ten minutes; she can describe his demeanor."',
      'Rephrase to observable facts: "What did he do after he read the letter?" instead of "Why was he upset?"',
      'Argue rational inference under 701: "Anyone who saw a car leave 30-foot skid marks can say it was going fast."',
      'Lay a foundation first: establish where the witness was and what they could see, then ask again.',
    ],
    examples: [
      { setup: 'Car crash. Bystander on direct.', q: 'Why do you think the driver ran the light?', verdict: 'Objectionable', why: 'The bystander cannot know the driver\'s reasons. Asks for another person\'s state of mind.' },
      { setup: 'Same bystander.', q: 'What did the driver do right before the crash?', a: 'He looked down at something in his lap for a couple of seconds.', verdict: 'Proper', why: 'Pure perception. Counsel can argue "phone" in closing, but the witness reports only what she saw.' },
      { setup: 'Same bystander.', q: 'If the driver had been paying attention, could he have stopped in time?', verdict: 'Objectionable', why: 'A hypothetical for a lay witness, and one that calls for accident-reconstruction expertise. Speculation and improper lay opinion.' },
      { setup: 'Employment case. Coworker on direct.', q: 'How did your manager seem when she came out of the meeting?', a: 'Furious. Her face was red and she slammed her office door.', verdict: 'Proper', why: 'A lay opinion about someone\'s visible emotional state, rationally based on perception (701). The witness also gave the observations behind it.' },
    ],
    pitfalls: [
      'Objecting to every opinion. Lay witnesses can say someone looked nervous, angry, drunk, or tired if they saw it.',
      'Waiting for the answer. Speculation is usually a question objection; once the guess is out, the jury has heard it.',
      'Using speculation against an expert. Experts may answer hypotheticals and reason beyond personal knowledge (Rule 703). Attack the basis instead.',
    ],
    realWorld: [
      'Federal Rules 602 and 701 are essentially the same as Midlands.',
      'Real judges vary a lot on speculation. Many allow "Do you know why..." as a foundation question, then sustain only if the witness admits they don\'t know and guesses anyway. Teaching tip: a clean real-world fix is "Do you know?" followed by "How do you know?"',
      'Some real judges view "speculation" as an informal label and will ask, "Under what rule, counsel?" Cite 602 or 701 so you are never caught without one.',
    ],
    objectionIds: ['speculation', 'personal_knowledge'],
    battle: { examType: 'DIRECT', witness: 'LAY' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'opinion',
    title: 'Improper Opinion (Lay and Expert)',
    rules: ['701', '702', '703', '704'],
    summary: 'Lay witnesses give only common-sense opinions based on what they perceived. Experts must be qualified and must base opinions on reliable methods applied to the facts.',
    explanation: [
      'Rule 701 limits lay opinions to ones that are (a) rationally based on the witness\'s own perception, (b) helpful to understanding the testimony or a fact in issue, and (c) not based on scientific, technical, or other specialized knowledge. A neighbor may say the defendant "seemed drunk"; the neighbor may not say his blood alcohol was about 0.12, or that a brake failure caused the crash.',
      'Rule 702 is the expert gate. The witness must be qualified by knowledge, skill, experience, training, or education. The proponent must then show the judge it is more likely than not that the expertise will help the jury, the opinion rests on sufficient facts or data, it comes from reliable principles and methods, and those methods were reliably applied to this case. Opinions must also stay inside the field the expert was qualified in: an emergency room doctor qualified in treating injuries is not automatically qualified on vehicle speed.',
      'Rule 703 lets experts rely on facts in the case they were made aware of, even inadmissible ones, if experts in the field would reasonably rely on them. But the proponent cannot use the expert as a conduit to put inadmissible facts in front of the jury unless their value in evaluating the opinion substantially outweighs prejudice.',
      'Rule 704 says an opinion is not objectionable just because it addresses the ultimate issue ("the stairs were unsafe"). The exception: in a criminal case, an expert cannot say whether the defendant had the mental state that is an element of the crime or a defense. Also, an opinion that merely tells the jury what result to reach, or states a legal conclusion ("he was negligent"), is usually unhelpful under 701 and 702.',
      'In Midlands, experts are not formally "tendered" or certified (Rule 702 comment). The examining attorney lays foundation through questions; the opposing attorney objects to qualifications or opinions when they fall short.',
    ],
    test: [
      'Lay or expert? If lay: is the opinion based on what they perceived, helpful, and free of specialized knowledge?',
      'If expert: was foundation laid for qualifications in this specific field?',
      'Is the opinion within that field?',
      'Is it based on sufficient facts or data in the case, using a reliable method, reliably applied?',
      'Criminal case: is an expert saying the defendant did or did not have the required mental state (704(b))?',
      'Is it a bare legal conclusion ("negligent", "guilty", "breached the contract")?',
    ],
    sayIt: [
      'Objection, improper lay opinion, Rule 701. Determining the cause of the fire requires specialized knowledge.',
      'Objection, Rule 702. Counsel has not laid a foundation that Dr. Patel is qualified in accident reconstruction.',
      'Objection, beyond the scope of the witness\'s expertise. She was qualified in toxicology, not in police procedure.',
      'Objection, Rule 704(b). The expert is testifying that the defendant intended to kill.',
      'Objection, Rule 702(b). The expert never reviewed the maintenance logs, so the opinion isn\'t based on sufficient facts or data.',
    ],
    respond: [
      'For lay opinion: list the perceptions behind it and stress it\'s everyday reasoning: "He smelled alcohol, saw him stumble, and heard slurred speech."',
      'For expert foundation: ask more qualification questions and reoffer the opinion.',
      'Tie the opinion to the method and data: "She applied the standard momentum analysis to the measured skid marks."',
      'Rephrase a legal conclusion into facts: "Did the defendant follow the industry standard for inspecting the stairs?"',
      'For 704(b): rephrase to the expert\'s observations and diagnosis, leaving the conclusion about intent to the jury.',
    ],
    examples: [
      { setup: 'Fire case. Restaurant cook (lay witness) on direct.', q: 'What caused the fire?', a: 'The fryer\'s thermostat failed and the oil overheated.', verdict: 'Objectionable', why: 'Determining cause requires technical knowledge. Unless the cook saw the thermostat fail, this is improper lay opinion (701(c)).' },
      { setup: 'Same cook.', q: 'What did you see coming from the fryer?', a: 'Thick black smoke, and the oil was bubbling much harder than normal.', verdict: 'Proper', why: 'Perception and an everyday comparison. The jury and the expert can draw the conclusion.' },
      { setup: 'Medical negligence. Plaintiff\'s nurse expert on direct, qualified in nursing practice.', q: 'In your opinion, did the surgeon\'s incision technique cause the infection?', verdict: 'Objectionable', why: 'Outside the field she was qualified in. Surgical technique and causation need a surgeon or infectious disease expert.' },
      { setup: 'Murder case. Defense psychiatrist on direct.', q: 'Was the defendant capable of premeditation that night?', verdict: 'Objectionable', why: 'Rule 704(b): an expert in a criminal case cannot opine on whether the defendant had the mental state that is an element. The psychiatrist can describe the diagnosis and its symptoms.' },
      { setup: 'Products case. Engineer on direct, qualified, after describing testing.', q: 'Based on your testing, do you have an opinion on whether the ladder design was unreasonably dangerous?', a: 'Yes. In my opinion it was.', verdict: 'Close call', why: 'Embracing the ultimate issue is allowed (704(a)), and the foundation is there. Opponents may argue "unreasonably dangerous" is a legal standard; many judges allow it from a qualified engineer.' },
    ],
    pitfalls: [
      'Calling every lay inference improper opinion. Speed, emotion, intoxication, identity, and similar ordinary judgments are allowed when based on perception.',
      'Objecting to an expert\'s ultimate-issue opinion just because it is ultimate. 704(a) says that alone is fine.',
      'Forgetting to object to qualifications before the opinion. Once the opinion is out, it\'s harder to fix.',
      'Asking the judge to "certify" or "tender" an expert in Midlands. The comment to 702 says not to.',
    ],
    realWorld: [
      'Federal Rule 702 was amended in December 2023 to add the "more likely than not" language. Midlands already uses the amended text, so mock trial and federal courts now match.',
      'In federal court, the judge\'s gatekeeping comes from Daubert v. Merrell Dow (1993) and Kumho Tire (1999). Many state courts still use the older Frye "general acceptance" test, so the same expert may be admissible in one courtroom and not the next.',
      'Real attorneys often tender experts in state courts. Many federal judges discourage it for the same reason Midlands bans it: declaring someone an "expert" in front of the jury seems like an endorsement.',
      'Real expert fights usually happen in pretrial Daubert hearings, not live. In mock trial, all of it happens on the stand, so qualification objections matter more.',
    ],
    caseLaw: [
      { id: 'bomberger2012', why: 'Sets the professional standard of care, which expert opinions in negligence cases often address. An expert must be qualified in that trade or profession.' },
      { id: 'allen2013', why: 'Professionals are held to a higher standard than amateurs. An expert should be qualified at the level they are judging.' },
      { id: 'zomerfeld2012', why: 'Under 104(a), the judge can use inadmissible evidence such as hearsay to decide whether an expert has adequate foundation.' },
    ],
    objectionIds: ['lay_opinion', 'expert_opinion'],
    battle: { examType: 'DIRECT', witness: 'EXPERT' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'foundation',
    title: 'Lack of Foundation',
    rules: ['602', '901', '702', '703', '104'],
    summary: 'Before testimony or an exhibit comes in, the proponent must show why the witness knows it or that the item is what it claims to be.',
    explanation: [
      '"Lack of foundation" is an umbrella objection. It always means the proponent skipped a step that has to come first. Because it is broad, a good foundation objection names the missing piece.',
      'Personal knowledge (Rule 602): before a witness describes an event, show they were there and could perceive it. "Where were you standing? Could you see the intersection? Was anything blocking your view?"',
      'Authentication (Rule 901): before an exhibit is used as what it claims to be, someone must give evidence sufficient to support a finding that it is genuine. For a photo: the witness recognizes the scene and the photo fairly and accurately shows it. For an email: distinctive content, the sender\'s address, the context. For a business record: a custodian or qualified witness (Rule 803(6)), or a certification (902(11)).',
      'Expert foundation (Rules 702 and 703): qualifications, the facts and data relied on, and the method, before the opinion.',
      'The bar is low. Rule 104(b) and Rule 901 ask only for evidence sufficient to support a finding, not proof the judge believes. Once that minimum is met, any remaining doubt goes to weight, which the jury decides and the opposing side can attack on cross.',
    ],
    test: [
      'What is being offered: testimony about an event, an exhibit, or an opinion?',
      'Testimony: has the witness been shown to have perceived it?',
      'Exhibit: has someone identified it and said how they know it is what it claims to be? Is there a hearsay problem too?',
      'Opinion: qualifications, basis, method?',
      'Name the missing step when you object.',
    ],
    sayIt: [
      'Objection, lack of foundation, Rule 602. Counsel hasn\'t established the witness was in the room.',
      'Objection, foundation, Rule 901. No one has identified Exhibit 4 or said how they know it\'s the defendant\'s email.',
      'Objection, lack of foundation for the expert\'s opinion. She hasn\'t testified to what data she reviewed.',
    ],
    respond: [
      'Lay it: "I\'ll lay a foundation, Your Honor," then ask the who/what/where/how questions.',
      'Argue it\'s already there from earlier testimony; point to the answer.',
      'Remind the judge the standard is sufficient to support a finding; doubts go to weight.',
      'Ask for conditional admission under 104(b) if another witness will supply the missing piece.',
    ],
    examples: [
      { setup: 'Robbery. Store clerk on direct.', q: 'What did the robber say to the customer at the back of the store?', verdict: 'Objectionable', why: 'No foundation that the clerk could hear the back of the store. Establish where she was and what she could hear first (602).' },
      { setup: 'Same clerk.', q: 'I\'m showing you what\'s marked Exhibit 3. Do you recognize it?', a: 'Yes, it\'s a still from our security camera. It shows the front counter the night of the robbery, the way it looked.', verdict: 'Proper', why: 'Recognition plus "fair and accurate depiction" is the standard foundation for a photo (901(b)(1)).' },
      { setup: 'Contract case. Plaintiff on direct.', q: 'Please read the email in Exhibit 7 to the jury.', verdict: 'Objectionable', why: 'The exhibit hasn\'t been identified or authenticated, and reading it aloud raises hearsay questions too. Foundation first.' },
      { setup: 'Slip and fall. Store employee on direct.', q: 'How long had the spill been on the floor?', a: 'At least an hour.', verdict: 'Close call', why: 'Proper if the employee saw the spill an hour earlier or is describing the dried edges they saw. Objectionable if it\'s a guess. Ask "How do you know?" before ruling.' },
    ],
    pitfalls: [
      'Saying only "foundation." Judges, and opposing counsel, will ask "Which foundation?" Name the missing piece.',
      'Confusing foundation with weight. A shaky but sufficient foundation comes in; attack it on cross.',
      'Forgetting the exhibit may also be hearsay. Authentication only proves what it is, not that it\'s admissible for its truth.',
    ],
    realWorld: [
      'Federal Rules 602, 901, and 702 match Midlands, so the foundation steps are the same.',
      'Federal Rule 902 now has two certification provisions for electronic evidence, 902(13) and 902(14), added in 2017, which let a certificate authenticate system records and copied data. Midlands has no equivalent, so electronic evidence in mock trial is authenticated by witness testimony or 901(b)(9) (process or system).',
      'In real courts, many foundation issues are resolved by stipulation or pretrial order before the jury ever sees the exhibit. In mock trial you lay foundation live, and judges score how efficiently you do it.',
    ],
    caseLaw: [
      { id: 'zomerfeld2012', why: 'When deciding admissibility under 104(a), the judge may consider inadmissible evidence. That evidence does not become admissible by doing so.' },
      { id: 'jung2015', why: 'Custodian certifications can establish admissibility without being admissible themselves. To put the certification itself in evidence, lay a separate foundation.' },
    ],
    objectionIds: ['lack_foundation', 'personal_knowledge'],
    battle: { examType: 'DIRECT', witness: 'POLICE' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'leading',
    title: 'Leading Questions',
    rules: ['611(c)'],
    summary: 'On direct, a question that suggests its own answer is leading. Leading is allowed on cross and with hostile or adverse witnesses.',
    explanation: [
      'A leading question puts the answer in the witness\'s mouth: "You were at the bank at 3 p.m., weren\'t you?" Rule 611(c) says leading questions should not be used on direct, except as necessary to develop the testimony. The reason is simple: the jury should hear the witness\'s account, not the lawyer\'s.',
      'The test is suggestion, not form. Yes/no questions are not automatically leading ("Did you see anything unusual?" is fine). A question is leading when it signals which answer counsel wants, often by packing a fact into the question ("Was the car red?" when color hasn\'t come up), adding tags ("isn\'t that right?"), or offering only the desired option.',
      'Exceptions under "as necessary to develop": preliminary or undisputed matters (name, job, "You\'re here to talk about the March 3rd crash"), transitions, refreshing or orienting a forgetful witness, and very young or frightened witnesses. On cross-examination, leading is expected (611(c)(1)). On direct, counsel may lead a hostile witness, an adverse party, or a witness identified with the adverse party (611(c)(2)).',
      'Best practice for objecting: pick your moments. One leading question on background is not worth an objection, and judges may find it petty. A leading question that supplies a disputed, important fact is.',
    ],
    test: [
      'Is this direct (or redirect)? If cross, leading is fine.',
      'Is the witness hostile, an adverse party, or identified with the adverse party? Then leading may be fine.',
      'Does the question suggest the answer, either by supplying the fact or signaling the preferred response?',
      'Is it on a preliminary, undisputed, or transitional matter? Then it\'s usually allowed.',
      'Does it matter? Object when the suggested fact is important or disputed.',
    ],
    sayIt: [
      'Objection, leading, Rule 611(c). Counsel is supplying the time.',
      'Objection, leading. This is counsel\'s witness, and the question suggests the answer on a disputed point.',
    ],
    respond: [
      'Rephrase immediately. "I\'ll rephrase, Your Honor," then convert to who, what, where, when, describe, or explain. Usually the best response.',
      'Argue it\'s preliminary: "It\'s background, Your Honor, and undisputed."',
      'Argue necessity: the witness is young, confused, or needs to be directed to a topic.',
      'Argue adverse witness under 611(c)(2): "Mr. Shaw is the defendant\'s business partner, a witness identified with an adverse party."',
    ],
    examples: [
      { setup: 'Direct of plaintiff\'s eyewitness.', q: 'The light was red when the truck entered the intersection, wasn\'t it?', verdict: 'Objectionable', why: 'Supplies the key disputed fact and asks for agreement. Rephrase: "What color was the light when the truck entered?"' },
      { setup: 'Same witness.', q: 'Did you notice the color of the traffic light?', a: 'Yes, it was red.', verdict: 'Proper', why: 'Yes/no, but neutral. It doesn\'t suggest which color.' },
      { setup: 'Same witness, start of direct.', q: 'You work as a pharmacist at Grove Street Pharmacy?', a: 'Yes.', verdict: 'Close call', why: 'Technically leading, but preliminary and undisputed. Most judges allow it, and objecting can look petty.' },
      { setup: 'Cross of the defendant.', q: 'You didn\'t check your mirrors before you changed lanes, did you?', verdict: 'Proper', why: 'Cross-examination. Leading is ordinarily allowed (611(c)(1)).' },
      { setup: 'Plaintiff calls the defendant company\'s safety manager on direct.', q: 'Your company never inspected that scaffold after June, correct?', verdict: 'Close call', why: 'Direct, but the manager is identified with the adverse party, so the court may allow leading (611(c)(2)). Counsel should ask for that permission or establish the relationship first.' },
    ],
    pitfalls: [
      'Thinking every yes/no question is leading. It isn\'t, unless it suggests the answer.',
      'Objecting to background leading. Judges usually overrule it and mark you down for wasting time.',
      'Forgetting the adverse witness exception when the other side calls your client.',
      'On your own direct, failing to recover. Have the open-ended version ready.',
    ],
    realWorld: [
      'Federal Rule 611(c) is identical to Midlands.',
      'Real judges are often more relaxed about leading than mock trial judges, especially on undisputed facts, because their main goal is efficiency. Mock trial judges are scoring skill, so clean open-ended directs are rewarded.',
    ],
    objectionIds: ['leading'],
    battle: { examType: 'DIRECT', witness: 'RANDOM' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'argumentative',
    title: 'Argumentative',
    rules: ['611(a)'],
    summary: 'A question that argues with the witness, comments on their answers, or asks them to accept counsel\'s conclusion rather than a fact is argumentative.',
    explanation: [
      'Argumentative is a form objection that comes from Rule 611(a): the court controls the mode of questioning to find the truth, avoid wasted time, and protect witnesses from harassment. Cross-examination may be tough and leading, but it must still seek facts.',
      'A question becomes argumentative when it stops asking and starts arguing: badgering ("You really expect this jury to believe that?"), commenting on testimony ("That\'s convenient, isn\'t it?"), or asking the witness to agree to an inference or conclusion that belongs in closing ("So you\'re lying to protect your brother?").',
      'Compare a strong cross question: "You told Officer Diaz you didn\'t see the car until it hit you." "Today you told this jury you saw it coming for a block." Those are facts the witness must confirm or deny. Asking "So which time were you lying?" argues the inference the jury should draw. Save that for closing.',
      'Tone matters too. Shouting, sarcasm, or not letting the witness answer can make an otherwise fine question argumentative or harassing.',
    ],
    test: [
      'Is counsel asking for a fact the witness can confirm or deny?',
      'Or is counsel asking the witness to agree with a characterization, motive, or conclusion?',
      'Is the "question" really a comment ("That\'s hard to believe, isn\'t it?")?',
      'Is counsel badgering: repeating, interrupting, mocking?',
    ],
    sayIt: [
      'Objection, argumentative. Counsel is arguing with the witness rather than asking a question. Rule 611(a).',
      'Objection, argumentative, Your Honor. That is closing argument, not a question.',
      'Objection, badgering the witness, 611(a)(3). Counsel won\'t let her finish her answer.',
    ],
    respond: [
      'Rephrase into facts: "Withdrawn. You were at the bar until 11? You had four drinks?"',
      'Argue it\'s proper impeachment: "I\'m confronting her with her prior statement; it goes to credibility."',
      'Point to Clement v. Mason: on cross you may ask about missing corroboration without shifting the burden.',
    ],
    examples: [
      { setup: 'Cross of defendant in a theft case.', q: 'You expect this jury to believe you found $5,000 in a parking lot?', verdict: 'Objectionable', why: 'Comments on credibility instead of asking for a fact. Ask "Where did you find the money? Did you report it?"' },
      { setup: 'Same cross.', q: 'You didn\'t report the money to anyone?', a: 'No.', verdict: 'Proper', why: 'Leading, but a factual question the witness can confirm or deny.' },
      { setup: 'Cross of eyewitness.', q: 'So you\'re just making that up, aren\'t you?', verdict: 'Objectionable', why: 'Asks the witness to accept counsel\'s conclusion. The jury decides whether she\'s lying.' },
      { setup: 'Cross of defense alibi witness.', q: 'There\'s not a single receipt, photo, or text message that shows you were with him that night, is there?', verdict: 'Close call', why: 'Pointed, but factual. Under Clement v. Mason, cross may highlight missing corroboration for the defense theory. It becomes argumentative if counsel adds "...because you weren\'t."' },
    ],
    pitfalls: [
      'Calling every aggressive leading question argumentative. Tough is allowed; arguing is not.',
      'Missing that the fix is usually to break the question into facts.',
      'On your own cross: asking the "one question too many" that argues your theory to the witness. Save it for closing.',
    ],
    realWorld: [
      'Argumentative is not named in any federal rule either; real judges rely on Federal Rule 611(a), which matches Midlands.',
      'Real judges tolerate more aggressive cross in some courts than others, and many treat argumentative and badgering as part of their general control of the courtroom rather than as a formal objection.',
      'One real difference: Federal Rule 611(b) limits cross to the subject matter of direct plus credibility. Midlands does not limit the initial cross (see Rule 611(b)), so "beyond the scope" is not a fallback objection on a first cross in mock trial.',
    ],
    caseLaw: [
      { id: 'clement2015', why: 'Cross-examining defense witnesses about a lack of corroborating evidence is proper and does not imply the burden has shifted.' },
    ],
    objectionIds: ['argumentative'],
    battle: { examType: 'CROSS', witness: 'RANDOM' },
  },

  /* ------------------------------------------------------------ */
  {
    id: 'hearsay',
    title: 'Hearsay',
    rules: ['801', '802', '803', '804', '805', '806'],
    summary: 'An out-of-court statement offered to prove that what it says is true is hearsay, and it is inadmissible unless an exclusion or exception applies.',
    explanation: [
      'Rule 801(c) defines hearsay in two parts: (1) a statement the declarant did not make while testifying at this trial, and (2) offered to prove the truth of the matter asserted. Both must be true. Rule 802 then keeps hearsay out unless a rule lets it in.',
      'Who said it does not matter, and this surprises students. "Out of court" means not said from this witness stand at this trial. The witness\'s own earlier words are hearsay too. If Maria testifies, "I told my sister that the man had a knife," and that is offered to prove the man had a knife, it is hearsay even though Maria is sitting right there. A statement is any assertion: spoken, written, or nonverbal conduct meant as an assertion, like pointing to identify someone.',
      'The truth question is where most arguments are won. The same words can be hearsay or not depending on why they are offered. Common non-hearsay purposes: effect on the listener ("He told me the brakes were bad," offered to show the listener had notice), verbal acts with legal significance (words of a contract, a threat, a defamatory statement), the declarant\'s state of mind shown circumstantially, impeachment with a prior inconsistent statement, and statements not assertive at all (questions, commands).',
      'Rule 801(d) lists statements that are defined as not hearsay even when offered for their truth. A testifying witness\'s prior inconsistent statement made under penalty of perjury, prior consistent statement offered to rebut a charge of recent fabrication or improper motive, and prior identification. And an opposing party\'s own statement (801(d)(2)): anything the other party said, adopted, authorized, or said through an employee or coconspirator, offered against them. It does not have to have been against interest when made.',
      'Rules 803 and 804 list exceptions. The 803 exceptions apply whether or not the declarant is available. The most used in mock trial: present sense impression (803(1)), excited utterance (803(2)), then-existing state of mind or condition (803(3)), statements for medical diagnosis or treatment (803(4)), recorded recollection (803(5)), business records (803(6)), and public records (803(8)). The 804 exceptions require the declarant to be unavailable (804(a)), for example by death or a privilege claim: former testimony, dying declarations, statements against interest, and others.',
      'Layers matter. A police report quoting a bystander has two levels: the report and the bystander\'s statement. Rule 805 admits it only if each layer fits an exception.',
    ],
    test: [
      'Is there a statement (an intended assertion), and was it made outside this trial\'s testimony?',
      'What is it offered to prove? If not its truth (notice, effect on listener, verbal act, impeachment), it isn\'t hearsay.',
      'If offered for truth: is it excluded under 801(d)? Opposing party\'s statement? Witness\'s prior statement?',
      'Does an 803 exception fit? Check each element, especially timing for 803(1) and 803(2).',
      'Is the declarant unavailable under 804(a)? Then check the 804(b) exceptions.',
      'More than one layer? Each one needs its own exception (805).',
    ],
    sayIt: [
      'Objection, hearsay, Rule 802. The witness is repeating what her neighbor told her, offered to prove the car was speeding.',
      'Objection, hearsay within hearsay, Rule 805. The report repeats the bystander\'s statement, and there\'s no exception for that layer.',
      'Objection, hearsay. Move to strike everything after "he told me."',
    ],
    respond: [
      'Not for the truth: "It\'s offered to show its effect on the listener, Your Honor. It explains why she called the police."',
      'Party opponent: "It\'s the defendant\'s own statement, offered against him. 801(d)(2)(A)."',
      'Name the exception and walk its elements: "Excited utterance, 803(2). He\'d just been hit by the car, he was shaking and shouting, and the statement is about the crash."',
      'Business record: lay the 803(6) foundation with a qualified witness.',
      'If the purpose is limited, say so, and keep using it only for that purpose. (Midlands has no limiting-instruction rule, so expect the judge to hold you to it.)',
    ],
    examples: [
      { setup: 'Car crash. Bystander on direct.', q: 'What did the other bystander say?', a: 'She said, "That truck ran the red light!"', verdict: 'Close call', why: 'Hearsay if offered to prove the truck ran the light. But if she shouted it right as the crash happened, it is likely a present sense impression (803(1)) or excited utterance (803(2)). The proponent must lay timing and stress foundation.' },
      { setup: 'Slip and fall. Store employee on direct for the plaintiff.', q: 'What did your manager tell you that morning?', a: 'She told me a customer had reported a spill in aisle 6.', verdict: 'Close call', why: 'Not hearsay if offered to show the store had notice of the spill (effect on listener, and notice is a fact of consequence). Hearsay if offered to prove there actually was a spill. Also, the manager is the defendant\'s employee speaking within the scope of employment, so 801(d)(2)(D) may apply when offered against the store.' },
      { setup: 'Assault. Victim on direct.', q: 'What did you tell the 911 operator?', a: 'I told her the man in the red jacket had hit me.', verdict: 'Objectionable', why: 'The witness\'s own out-of-court statement, offered for its truth, is hearsay. Unless an exception fits (perhaps excited utterance or present sense impression depending on timing), she should simply testify to what happened.' },
      { setup: 'Contract case. Plaintiff on direct.', q: 'What did the defendant say when you shook hands?', a: 'He said, "Deal. Thirty thousand, delivered by June."', verdict: 'Proper', why: 'Two independent reasons: the words are a verbal act forming the contract, and they are an opposing party\'s statement (801(d)(2)(A)).' },
      { setup: 'Products case. Plaintiff\'s doctor on direct.', q: 'What did the patient tell you during the exam?', a: 'That his hand got caught when the guard came loose.', verdict: 'Close call', why: 'Statements about the general cause of an injury, made for treatment, fit 803(4). Who was at fault ("the guard was badly designed") would not be pertinent to treatment.' },
    ],
    pitfalls: [
      'Thinking hearsay means only someone else\'s words. The witness\'s own prior out-of-court statements count.',
      'Objecting to every "he said." Ask why it is offered. Many statements are not for their truth.',
      'Forgetting 801(d)(2). Anything the opposing party said is fair game against them. No exception needed.',
      'Naming an exception without its elements. Excited utterance needs a startling event and a statement made while under its stress.',
      'Missing the second layer in reports and emails.',
      'Trying to use the catch-all residual exception. Midlands omits Rule 807.',
    ],
    realWorld: [
      'Prior inconsistent statements: as of December 1, 2026, Federal Rule 801(d)(1)(A) no longer requires the prior statement to have been made under oath. Any prior inconsistent statement of a testifying witness can now be used for its truth in federal court, subject to Rule 403. Midlands still requires that it was given under penalty of perjury at a trial, hearing, other proceeding, or deposition. In mock trial, an unsworn inconsistent statement is usable to impeach, not as proof.',
      'Prior consistent statements: federal Rule 801(d)(1)(B) has a second branch, added in 2014, admitting them to rehabilitate a witness attacked on other grounds (such as faulty memory). Midlands has only the recent fabrication or improper motive branch, so a consistent statement offered to rehabilitate after an attack on memory is hearsay in Midlands.',
      'Residual exception: federal courts have Rule 807, a catch-all for trustworthy hearsay that fits no specific exception. Midlands omits it. If no listed exception fits, it\'s out.',
      'Successors in interest: since December 2024, Federal Rule 801(d)(2) admits a statement against a party whose claim derives from the declarant (for example an estate). Midlands does not include that sentence.',
      'Common misconception: many people think "hearsay" means anything that wasn\'t said by the witness on the stand, or only other people\'s words. Older common law debates went back and forth on whether a witness\'s own earlier words should count when they can be cross-examined now. The modern rule, in Midlands and federal court alike, treats them as hearsay unless 801(d)(1) applies. Expect some judges to let routine "I told him to stop" narrative slide when it isn\'t really offered for its truth.',
      'Criminal cases in real courts add the Confrontation Clause (Crawford v. Washington, 2004): testimonial hearsay against a defendant is barred unless the declarant testifies or was cross-examined earlier. Midlands is in the U.S. and governed by the Constitution (Rule 101 comment), so a sharp competitor can raise it, but judges vary in how they handle constitutional arguments in a round.',
    ],
    caseLaw: [
      { id: 'zomerfeld2012', why: 'In deciding whether a hearsay exception applies, the judge may consider other inadmissible evidence, including character evidence.' },
      { id: 'jung2015', why: 'A records custodian\'s certification can support a business-record ruling without itself being admitted.' },
    ],
    objectionIds: ['hearsay'],
    battle: { examType: 'DIRECT', witness: 'POLICE' },
  },
];

export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map(t => [t.id, t]));
