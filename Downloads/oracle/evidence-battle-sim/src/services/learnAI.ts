import { callAI, callJSON, str, arr, obj, clamp } from './ai';
import { AMTA_PACK, LearnPack, PracticeSubject, UTAH_PACK, baseRule, packCase, packExcerpt } from '../content/learn';

export type DrillMode = 'OBJECT' | 'DEFEND' | 'JUDGE';

export interface DrillLine { speaker: 'Q' | 'A'; text: string }

export interface DrillItem {
  id: string;
  context: string;
  examType: 'DIRECT' | 'CROSS';
  prior: DrillLine[];
  question: string;
  answer: string;
  /** Where the issue (or the contested point) sits. */
  target: 'QUESTION' | 'ANSWER';
  /** True when no objection should be sustained. */
  proper: boolean;
  issue: { objection: string; rule: string; explanation: string } | null;
  /** What opposing counsel says when objecting (used in Defend and Judge). */
  objection: string;
  /** The proponent's response (used in Judge; the model answer in Defend). */
  response: string;
  ruling: 'SUSTAINED' | 'OVERRULED';
  rulingWhy: string;
}

export interface DrillGrade {
  correct: boolean;
  score: number; // 0-3
  ruling?: 'SUSTAINED' | 'OVERRULED';
  spokenRuling?: string;
  feedback: string;
  model: string;
}

const coachSystem = (pack: LearnPack) => `You are an evidence coach and practice-problem writer for ${pack.audience}.
You apply the ${pack.rulesName} exactly${pack.id === 'UTAH' ? ', citing Utah rule numbers (which differ from AMTA and federal numbering in places, e.g. Utah 803(b) is excited utterance and Utah 614 is invention of fact)' : ''}. Be legally accurate, realistic, and concise. Questions sound like prepared trial attorneys; answers sound like real people.
Always respond with a single JSON object and nothing else.`;

function rulesFor(subject: PracticeSubject, pack: LearnPack): string {
  const nums = new Set(subject.ruleRefs.map(baseRule));
  // Hearsay drills need the whole article; character drills need the impeachment rules.
  if (nums.has('801') || nums.has('803')) ['801', '802', '803', '804', '805'].forEach(n => nums.add(n));
  if (nums.has('404')) (pack.id === 'UTAH' ? ['406', '608', '609', '610'] : ['405', '608', '609']).forEach(n => nums.add(n));
  // Utah's objection list and witness-statement rules live in the Rules of Competition.
  if (pack.id === 'UTAH') ['611', '614', '2.3', '2.4', '4.13', '4.16', '4.19'].forEach(n => nums.add(n));
  return pack.rules.filter(r => !r.omitted && nums.has(r.number))
    .map(r => `${r.article === 'C' ? 'Competition Rule' : 'Rule'} ${r.number}. ${r.title}\n${r.text}`).join('\n\n');
}

const MODE_BRIEF: Record<DrillMode, string> = {
  OBJECT: 'The student plays opposing counsel and decides whether to object, and on what ground.',
  DEFEND: 'The student plays the examining attorney. Opposing counsel objects; the student must respond (argue, rephrase, or concede).',
  JUDGE: 'The student plays the judge. Both attorneys argue; the student rules and explains why.',
};

export async function generateDrill(subject: PracticeSubject, mode: DrillMode, count = 5, pack: LearnPack = AMTA_PACK): Promise<DrillItem[]> {
  const proper = Math.max(1, Math.round(count * 0.4));
  const prompt = `Write ${count} short practice moments focused on: ${subject.title}.
${subject.summary}
Mode: ${MODE_BRIEF[mode]}

GOVERNING RULES (${pack.rulesName}, official text):
"""
${rulesFor(subject, pack)}
"""

Requirements:
- About ${count - proper} moments with a genuine, sustainable problem under ${subject.ruleRefs.map(r => `Rule ${r}`).join(', ')}, and about ${proper} that LOOK like they might be, but are proper (a classic trap: an exception applies, a non-character or not-for-the-truth purpose, proper foundation, allowed on cross, etc.). Shuffle the order.
- Vary the setting (civil and criminal; different witnesses; direct and cross), and vary difficulty from clear to subtle.
- Each moment: 1-2 sentences of context, 0-2 prior Q/A lines that set it up, then the key question and the witness's answer.
- target is where the problem (or the contested point) sits: the QUESTION (objection made before the answer) or the ANSWER.
- objection: what opposing counsel says when objecting, 1 sentence, naming a ground and rule. For proper moments, it is a plausible but losing objection.
- response: the examining attorney's response to that objection, 1-2 sentences starting "Your Honor,". ${mode === 'JUDGE' ? 'Make some responses strong and some weak, so the student must judge the argument rather than the speaker.' : 'Make it the best available response (on objectionable moments, the right move may be to rephrase or concede).'}
- ruling: the correct ruling on that objection under the ${pack.shortName} rules; rulingWhy: 1-3 sentences a coach would say, citing the rule.
- Never put "objection" in the witness's answer. Stay realistic; no cartoonish problems.

Return JSON:
{"items":[{"context":"...","examType":"DIRECT"|"CROSS","prior":[{"speaker":"Q"|"A","text":"..."}],"question":"...","answer":"...","target":"QUESTION"|"ANSWER","proper":true|false,"issue":null|{"objection":"name","rule":"e.g. ${pack.id === 'UTAH' ? '803(b)' : '803(2)'}","explanation":"1-2 sentences"},"objection":"...","response":"...","ruling":"SUSTAINED"|"OVERRULED","rulingWhy":"..."}]}`;

  return callJSON({ system: coachSystem(pack), prompt, maxTokens: 4000 }, v => {
    const items = arr(obj(v).items, x => {
      const o = obj(x);
      const iss = o.issue && typeof o.issue === 'object' ? obj(o.issue) : null;
      // Keep the answer key consistent: a moment is proper exactly when the objection is overruled.
      const ruling = o.ruling === 'SUSTAINED' ? 'SUSTAINED' : 'OVERRULED';
      const proper = ruling === 'OVERRULED';
      return {
        id: crypto.randomUUID(),
        context: str(o.context),
        examType: o.examType === 'CROSS' ? 'CROSS' : 'DIRECT',
        prior: arr(o.prior, p => { const l = obj(p); return { speaker: l.speaker === 'A' ? 'A' : 'Q', text: str(l.text) } as DrillLine; }).filter(l => l.text),
        question: str(o.question).replace(/^Q[:.]\s*/i, ''),
        answer: str(o.answer).replace(/^A[:.]\s*/i, ''),
        target: o.target === 'ANSWER' ? 'ANSWER' : 'QUESTION',
        proper,
        issue: !proper && iss ? { objection: str(iss.objection), rule: str(iss.rule), explanation: str(iss.explanation) } : null,
        objection: str(o.objection),
        response: str(o.response),
        ruling,
        rulingWhy: str(o.rulingWhy),
      } as DrillItem;
    }).filter(i => i.question && i.objection && i.rulingWhy);
    if (items.length < Math.min(3, count)) throw new Error('Could not write the drill. Please try again.');
    return items;
  });
}

function itemBlock(item: DrillItem): string {
  return `CONTEXT: ${item.context} (${item.examType.toLowerCase()} examination)
${item.prior.map(l => `${l.speaker}: ${l.text}`).join('\n')}
Q: ${item.question}
A: ${item.answer}
The contested point is in the ${item.target.toLowerCase()}.
ANSWER KEY: ${item.proper ? 'PROPER: no objection should be sustained.' : `OBJECTIONABLE: ${item.issue?.objection} (Rule ${item.issue?.rule}). ${item.issue?.explanation}`}
Opposing counsel's objection in this drill: "${item.objection}"
Best response from examining counsel: "${item.response}"
Correct ruling on that objection: ${item.ruling}. Why: ${item.rulingWhy}`;
}

/** Grade a typed student move. For simple picks (no objection, a bare ruling) use gradeLocally. */
export async function gradeDrill(subject: PracticeSubject, mode: DrillMode, item: DrillItem, input: { text?: string; ruling?: 'SUSTAINED' | 'OVERRULED' }, pack: LearnPack = AMTA_PACK): Promise<DrillGrade> {
  const task = mode === 'OBJECT'
    ? `The student, as opposing counsel, objected: "${input.text}". Did they spot the real problem and name the right ground and rule? If the moment is proper, objecting was a mistake (unless their objection is genuinely valid on another ground; say so).`
    : mode === 'DEFEND'
      ? `Opposing counsel objected: "${item.objection}". The student, as examining counsel, responded: "${input.text}". As judge, rule on the objection in light of the student's response, then grade it. If there was no good response, conceding or rephrasing gracefully is the right move and earns full credit; arguing a losing point does not.`
      : `Examining counsel responded: "${item.response}". The student, as judge, ruled ${input.ruling} and explained: "${input.text || '(no explanation)'}". Grade the ruling and especially the reasoning.`;

  const prompt = `Practice subject: ${subject.title}

${itemBlock(item)}

${task}

Scoring 0-3: 3 = right call with precise reasoning and rule; 2 = right call, imprecise reasoning or rule; 1 = partly right; 0 = wrong.
Return JSON: {"correct":true|false,${mode === 'DEFEND' ? '"ruling":"SUSTAINED"|"OVERRULED","spokenRuling":"what the judge says from the bench, 1 sentence",' : ''}"score":0,"feedback":"2-3 sentences, second person, coach's voice","model":"the ideal ${mode === 'OBJECT' ? 'objection (or \\"No objection.\\")' : mode === 'DEFEND' ? 'response to the objection' : 'ruling with a one-sentence reason'}"}`;

  return callJSON({ system: coachSystem(pack) + `\n\n${pack.rulesName.toUpperCase()} (excerpt):\n` + rulesFor(subject, pack), prompt, maxTokens: 600, tier: 'fast' }, v => {
    const o = obj(v);
    return {
      correct: o.correct === true,
      score: clamp(o.score, 0, 3),
      ruling: o.ruling === 'SUSTAINED' ? 'SUSTAINED' : o.ruling === 'OVERRULED' ? 'OVERRULED' : undefined,
      spokenRuling: str(o.spokenRuling) || undefined,
      feedback: str(o.feedback),
      model: str(o.model),
    };
  });
}

/** Grade instantly without AI when the student made a pick without typing. */
export function gradeLocally(mode: DrillMode, item: DrillItem, pick: { noObjection?: boolean; ruling?: 'SUSTAINED' | 'OVERRULED' }): DrillGrade {
  if (mode === 'OBJECT') {
    const correct = item.proper;
    return {
      correct, score: correct ? 3 : 0,
      feedback: correct ? `Good restraint. ${item.rulingWhy}` : `There was a real problem here. ${item.issue?.explanation ?? item.rulingWhy}`,
      model: correct ? 'No objection.' : `Objection, ${item.issue?.objection ?? 'Your Honor'}${item.issue?.rule ? `, Rule ${item.issue.rule}` : ''}.`,
    };
  }
  const correct = pick.ruling === item.ruling;
  return {
    correct, score: correct ? 2 : 0,
    feedback: `${correct ? 'Right call.' : 'Not this time.'} ${item.rulingWhy}`,
    model: `${item.ruling === 'SUSTAINED' ? 'Sustained' : 'Overruled'}. ${item.rulingWhy}`,
  };
}

/** Answer a student's question about a lesson. Plain text. */
export async function askAboutLesson(lesson: {
  title: string; ruleRefs: string[]; summary: string; explanation: string[]; realWorld: string[]; caseIds: string[];
}, history: { role: 'student' | 'coach'; text: string }[], question: string, pack: LearnPack = AMTA_PACK): Promise<string> {
  const cases = lesson.caseIds.map(id => packCase(pack, id)).filter(Boolean).map(c => `${c!.name} (${c!.year}): ${c!.text}`).join('\n');
  if (pack.id === 'UTAH') return askUtah(lesson, history, question);
  const system = `You are a friendly, precise evidence coach for mock trial students (high school through law school).
Answer under the AMTA Midlands Rules of Evidence first. Then, only when it matters, add one or two sentences on how real courtrooms differ (Federal Rules of Evidence as of December 2026; e.g. FRE 801(d)(1)(A) dropped its oath requirement effective December 1, 2026). If you are unsure about real-world law, say so rather than guess.
Cite Midlands case law ONLY from the cases provided; never invent cases or holdings. You may name landmark U.S. Supreme Court cases only when you are certain of them.
Use plain language and a short example when helpful. Keep answers under 180 words. No headings. If the question is off-topic (not evidence, trial advocacy, or mock trial), steer back politely.

FULL MIDLANDS RULES OF EVIDENCE:
"""
${AMTA_PACK.fullText}
"""`;
  const prompt = `LESSON: ${lesson.title}
Rules: ${lesson.ruleRefs.map(r => `Rule ${r}:\n${packExcerpt(pack, r)}`).join('\n\n')}
Summary: ${lesson.summary}
Lesson text: ${lesson.explanation.join(' ')}
Real-courtroom notes: ${lesson.realWorld.join(' ')}
${cases ? `Midlands case law linked to this lesson:\n${cases}` : ''}

CONVERSATION SO FAR:
${history.slice(-8).map(h => `${h.role === 'student' ? 'Student' : 'Coach'}: ${h.text}`).join('\n') || '(none)'}

Student: ${question}
Coach:`;
  return callAI({ system, prompt, maxTokens: 600 });
}

/** The Utah version of the lesson coach: Utah rules first, then AMTA and federal differences when they matter. */
async function askUtah(lesson: {
  title: string; ruleRefs: string[]; summary: string; explanation: string[]; realWorld: string[]; caseIds: string[];
}, history: { role: 'student' | 'coach'; text: string }[], question: string): Promise<string> {
  const system = `You are a friendly, precise evidence coach for high school students in the Utah State Mock Trial competition.
Answer under the Utah Simplified Mock Trial Rules of Evidence and the Utah Rules of Competition first, citing Utah rule numbers. Every Utah round is a bench trial. Then, only when it matters, add one or two sentences on how the AMTA Midlands rules or real courtrooms (Federal Rules of Evidence as of December 2026) differ. Utah departs from both in important ways: witness statements are not hearsay (Utah 801(d)(1)), Utah has only six 803 exceptions, no witness may testify about how the case should be decided (Utah 704), tendering experts is not allowed (Utah 702(b), Competition Rule 4.19), and invention of fact is Utah Rule 614. If you are unsure about real-world or AMTA law, say so rather than guess.
Never invent cases or holdings. Utah's case-specific law comes from each year's case packet, which you do not have; if a question depends on it, say the student should check the packet.
Use plain language and a short example when helpful. Keep answers under 180 words. No headings. If the question is off-topic (not evidence, trial advocacy, or mock trial), steer back politely.

FULL UTAH RULES:
"""
${UTAH_PACK.fullText}
"""`;
  const prompt = `LESSON: ${lesson.title}
Rules: ${lesson.ruleRefs.map(r => `Rule ${r}:\n${packExcerpt(UTAH_PACK, r)}`).join('\n\n')}
Summary: ${lesson.summary}
Lesson text: ${lesson.explanation.join(' ')}
Differences and real-courtroom notes: ${lesson.realWorld.join(' ')}

CONVERSATION SO FAR:
${history.slice(-8).map(h => `${h.role === 'student' ? 'Student' : 'Coach'}: ${h.text}`).join('\n') || '(none)'}

Student: ${question}
Coach:`;
  return callAI({ system, prompt, maxTokens: 600 });
}
