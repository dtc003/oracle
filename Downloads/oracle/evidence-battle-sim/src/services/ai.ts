import {
  RulesetType,
  ExaminationType,
  CaseType,
  CaseFile,
  ExamPlan,
  ExamBeat,
  KeyedExchange,
  IssueKey,
  CounselResponse,
  Grade,
  ObjectionTarget,
  TranscriptEntry,
  ScriptedQA,
  CustomRules,
  PlannedIssue,
} from '../types';
import { getRuleset, getObjectionTypes, getObjectionType, ruleLabel } from './rules';

/* ------------------------------------------------------------------ */
/* Transport                                                           */
/* ------------------------------------------------------------------ */

type Tier = 'fast' | 'smart';

async function callAI(opts: {
  system: string;
  prompt: string;
  maxTokens?: number;
  json?: boolean;
  tier?: Tier;
}): Promise<string> {
  const response = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemPrompt: opts.system,
      prompt: opts.prompt,
      maxTokens: opts.maxTokens ?? 800,
      json: opts.json ?? false,
      tier: opts.tier ?? 'smart',
    }),
  });
  if (!response.ok) {
    let msg = 'Failed to generate AI response';
    try { msg = (await response.json()).error || msg; } catch { /* ignore */ }
    throw new Error(msg);
  }
  const data = await response.json();
  return data.content as string;
}

async function callJSON<T>(opts: Parameters<typeof callAI>[0], validate: (v: unknown) => T, retries = 1): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      const raw = await callAI({ ...opts, json: true });
      const match = raw.match(/\{[\s\S]*\}/);
      return validate(JSON.parse(match ? match[0] : raw));
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('AI returned invalid JSON');
}

/* small validation helpers */
const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v.trim() : fallback);
const arr = <T>(v: unknown, map: (x: unknown) => T): T[] => (Array.isArray(v) ? v.map(map) : []);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});
const clamp = (n: unknown, lo: number, hi: number): number => {
  const x = typeof n === 'number' ? n : Number(n);
  return Number.isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x))) : lo;
};

/* ------------------------------------------------------------------ */
/* Shared context                                                      */
/* ------------------------------------------------------------------ */

export interface RulesContext {
  ruleset: RulesetType;
  examType: ExaminationType;
  customRules?: CustomRules;
}

function rulesBlock(ctx: RulesContext): string {
  if (ctx.ruleset === 'CUSTOM' && ctx.customRules?.text) {
    return `GOVERNING RULES OF EVIDENCE: "${ctx.customRules.name}" (provided by the user; these are authoritative, cite their numbering):
"""
${ctx.customRules.text.slice(0, 60000)}
"""`;
  }
  const rs = getRuleset(ctx.ruleset);
  return `GOVERNING RULES OF EVIDENCE: ${rs.name}
${rs.rules.map(r => `Rule ${r.number} (${r.title}): ${r.text}`).join('\n')}`;
}

function objectionMenu(ctx: RulesContext): string {
  return getObjectionTypes(ctx.ruleset, ctx.examType)
    .map(o => `- ${o.id} | ${o.name} | Rule ${ruleLabel(o, ctx.ruleset)} | targets ${o.target.toLowerCase()} | ${o.description}`)
    .join('\n');
}

function caseBlock(cf: CaseFile): string {
  return `CASE: ${cf.caption} (${cf.caseType.toLowerCase()})
Summary: ${cf.summary}
Key facts:
${cf.keyFacts.map(f => `- ${f}`).join('\n')}
Exhibits:
${cf.exhibits.map(e => `- ${e.id}: ${e.title} — ${e.description}`).join('\n') || '- none'}
WITNESS: ${cf.witness.name}, ${cf.witness.role}, called by ${cf.witness.calledBy}
Background: ${cf.witness.background}
Personally knows: ${cf.witness.personalKnowledge.join('; ')}
Does NOT personally know: ${cf.witness.doesNotKnow.join('; ')}
Witness statement (sworn, part of the case file):
"""${cf.witness.statement}"""
This is a ${cf.examinationType === 'DIRECT' ? 'DIRECT' : 'CROSS'} examination conducted by counsel for ${cf.examiningParty}.`;
}

function transcriptBlock(t: TranscriptEntry[], n = 14): string {
  if (!t.length) return '(examination has not begun)';
  return t.slice(-n).map(e => `${e.speaker}: ${e.content}`).join('\n');
}

const ENGINE_SYSTEM = `You are the content engine for a courtroom evidence trainer used by high school, college, and law students practicing mock trial.
Your output must be legally accurate, internally consistent with the case file, and realistic: questions should sound like a prepared trial attorney, answers like a real person on the stand (plain speech, occasional hesitation, no legal jargon from lay witnesses).
Planted evidentiary problems must be genuine and textbook-clear enough to teach, but natural: never cartoonish, never announced. Clean exchanges must be genuinely clean.
Always respond with a single JSON object and nothing else.`;

/* ------------------------------------------------------------------ */
/* 1. Case file                                                        */
/* ------------------------------------------------------------------ */

export async function generateCaseFile(
  ctx: RulesContext,
  opts: { caseType?: CaseType | 'RANDOM'; seed?: { claims: string; keyFacts: string; parties: Record<string, string | undefined>; caseType: CaseType } }
): Promise<CaseFile> {
  const examType = ctx.examType;
  const seed = opts.seed;
  const typeLine = seed
    ? `Build the case file from the user's case: type ${seed.caseType}; parties ${JSON.stringify(seed.parties)}; claims/charges: ${seed.claims}; facts: ${seed.keyFacts}. Stay faithful to these facts; fill gaps plausibly.`
    : opts.caseType && opts.caseType !== 'RANDOM'
      ? `Invent an original ${opts.caseType.toLowerCase()} case.`
      : 'Invent an original case; choose civil or criminal at random.';

  const prompt = `${typeLine}
Settings vary widely (pick something fresh: e.g. a restaurant kitchen fire, a youth soccer injury, a cryptocurrency theft, a construction-site fall, a pharmacy error, a hit-and-run, a breach of a band's management contract, a burglary of a vintage guitar shop). Avoid famous cases and real people.

Create a case file built for evidence practice. The witness's knowledge must include natural opportunities for hearsay (things others told them), things they did NOT see (so speculation and personal knowledge problems are real), at least one document or recording exhibit, and some character/prior-act information about a party.
The examination will be a ${examType} examination of this witness.

Return JSON:
{
 "caption": "Party v. Party" or "State v. Name",
 "caseType": "CIVIL" | "CRIMINAL",
 "summary": "3-4 sentences: what happened and what is disputed",
 "keyFacts": ["6-9 specific facts with names, dates, times, places"],
 "exhibits": [{"id":"Exhibit 1","title":"...","description":"..."}],
 "witness": {
   "name": "...", "role": "e.g. eyewitness, store manager, plaintiff", "calledBy": "party that calls this witness",
   "voice": "MALE" | "FEMALE",
   "background": "2 sentences",
   "personalKnowledge": ["5-7 things the witness personally saw/heard/did"],
   "doesNotKnow": ["3-5 things the witness did not perceive but may have heard about or might guess at"],
   "statement": "First-person sworn witness statement, 220-320 words, specific and consistent with the facts. Include at least one thing someone else told the witness."
 },
 "examiningParty": "${examType === 'DIRECT' ? 'the party who called the witness' : 'the opposing party'} (name it)"
}`;

  return callJSON({ system: ENGINE_SYSTEM + '\n\n' + rulesBlock(ctx), prompt, maxTokens: 2200 }, v => {
    const o = obj(v);
    const w = obj(o.witness);
    const cf: CaseFile = {
      caption: str(o.caption, 'Untitled Case'),
      caseType: o.caseType === 'CRIMINAL' ? 'CRIMINAL' : 'CIVIL',
      summary: str(o.summary),
      keyFacts: arr(o.keyFacts, x => str(x)).filter(Boolean),
      exhibits: arr(o.exhibits, x => { const e = obj(x); return { id: str(e.id, 'Exhibit'), title: str(e.title), description: str(e.description) }; }),
      witness: {
        name: str(w.name, 'The Witness'),
        role: str(w.role, 'Witness'),
        calledBy: str(w.calledBy),
        voice: w.voice === 'MALE' ? 'MALE' : 'FEMALE',
        background: str(w.background),
        personalKnowledge: arr(w.personalKnowledge, x => str(x)),
        doesNotKnow: arr(w.doesNotKnow, x => str(x)),
        statement: str(w.statement),
      },
      examinationType: examType,
      examiningParty: str(o.examiningParty, 'counsel'),
    };
    if (!cf.summary || !cf.witness.statement || cf.keyFacts.length < 3) throw new Error('Incomplete case file');
    return cf;
  });
}

/* ------------------------------------------------------------------ */
/* 2. Examination plan                                                 */
/* ------------------------------------------------------------------ */

/** Pick which issues to plant. Weighted toward the student's weak spots if provided. */
export function chooseIssues(ctx: RulesContext, beats: number, weakIds: string[] = []): PlannedIssue[] {
  const types = getObjectionTypes(ctx.ruleset, ctx.examType);
  const count = Math.round(beats * 0.55); // ~55% of beats carry a problem; the rest are clean
  const pool: string[] = [];
  types.forEach(t => {
    const core = ['leading', 'hearsay', 'speculation', 'personal_knowledge', 'relevance', 'lay_opinion', 'compound', 'argumentative', 'narrative'].includes(t.id);
    const w = (core ? 3 : 1) + (weakIds.includes(t.id) ? 3 : 0);
    for (let i = 0; i < w; i++) pool.push(t.id);
  });
  const picked: PlannedIssue[] = [];
  const used = new Map<string, number>();
  while (picked.length < count && pool.length) {
    const id = pool[Math.floor(Math.random() * pool.length)];
    if ((used.get(id) ?? 0) >= 2) continue;
    used.set(id, (used.get(id) ?? 0) + 1);
    const t = types.find(x => x.id === id)!;
    const target: ObjectionTarget = t.target === 'EITHER' ? (Math.random() < 0.5 ? 'QUESTION' : 'ANSWER') : t.target;
    picked.push({ objectionId: id, target });
  }
  return picked;
}

export async function generateExamPlan(ctx: RulesContext, cf: CaseFile, issues: PlannedIssue[], beats = 12): Promise<ExamPlan> {
  const issueList = issues.map(i => {
    const t = getObjectionType(i.objectionId)!;
    return `- ${t.id} (${t.name}) in the ${i.target.toLowerCase()}`;
  }).join('\n');

  const prompt = `${caseBlock(cf)}

Write the examining attorney's outline for this ${cf.examinationType.toLowerCase()} examination: exactly ${beats} beats in a logical order (${cf.examinationType === 'DIRECT'
    ? 'introduce and accredit the witness, set the scene, walk through events chronologically, lay foundation for exhibits, close on the strongest point'
    : 'short, controlled chapters that box in the witness, expose bias or lack of perception, and undercut the direct'}).

Assign each of these planted problems to the ONE beat where it would arise most naturally (e.g. hearsay where the witness recounts what someone said; leading where counsel is impatient to reach a key fact; speculation where the witness didn't see something). Every other beat gets "plannedIssue": null. Do not place two problems in one beat.
Problems to plant:
${issueList || '(none)'}

Return JSON:
{
 "theory": "one sentence: what this examination is trying to prove",
 "beats": [{"id":1,"topic":"short title","purpose":"what fact this beat establishes","plannedIssue": {"objectionId":"...","target":"QUESTION"|"ANSWER"} | null}]
}`;

  return callJSON({ system: ENGINE_SYSTEM + '\n\n' + rulesBlock(ctx), prompt, maxTokens: 1600 }, v => {
    const o = obj(v);
    const validIds = new Set(getObjectionTypes(ctx.ruleset, ctx.examType).map(t => t.id));
    const bs: ExamBeat[] = arr(o.beats, (x, ) => {
      const b = obj(x);
      const pi = obj(b.plannedIssue);
      const id = str(pi.objectionId);
      return {
        id: 0,
        topic: str(b.topic),
        purpose: str(b.purpose),
        plannedIssue: id && validIds.has(id) ? { objectionId: id, target: pi.target === 'ANSWER' ? 'ANSWER' : 'QUESTION' } : null,
      } as ExamBeat;
    }).filter(b => b.topic).map((b, i) => ({ ...b, id: i + 1 }));
    if (bs.length < 4) throw new Error('Plan too short');
    return { theory: str(o.theory), beats: bs };
  });
}

/* ------------------------------------------------------------------ */
/* 3. Keyed exchange along the plan                                    */
/* ------------------------------------------------------------------ */

function parseIssue(v: unknown, ctx: RulesContext): IssueKey | null {
  if (!v || typeof v !== 'object') return null;
  const o = obj(v);
  const id = str(o.objectionId);
  const t = getObjectionType(id);
  if (!t) return null;
  return {
    objectionId: id,
    objectionName: t.name,
    rule: str(o.rule) || ruleLabel(t, ctx.ruleset),
    explanation: str(o.explanation),
    colorableResponse: str(o.colorableResponse),
  };
}

export async function generateExchange(
  ctx: RulesContext,
  cf: CaseFile,
  plan: ExamPlan,
  beat: ExamBeat,
  transcript: TranscriptEntry[],
  note?: string
): Promise<KeyedExchange> {
  const planned = beat.plannedIssue ? getObjectionType(beat.plannedIssue.objectionId) : null;
  const plantLine = planned
    ? `PLANT THIS PROBLEM: ${planned.name} (${planned.description}) in the ${beat.plannedIssue!.target.toLowerCase()}. Make it genuine and clear to a trained ear, but natural. Everything else about the exchange must be proper.`
    : 'This exchange must be CLEAN: a proper question and a proper, responsive answer with no valid objection. (Opponents will try to object anyway — make it hold up.)';

  const prompt = `${caseBlock(cf)}

EXAMINATION THEORY: ${plan.theory}
OUTLINE: ${plan.beats.map(b => `${b.id}. ${b.topic}`).join(' | ')}
CURRENT BEAT ${beat.id}: ${beat.topic} — ${beat.purpose}

TRANSCRIPT SO FAR:
${transcriptBlock(transcript)}
${note ? `\nCOURT NOTE: ${note}\n` : ''}
Write the next single question-and-answer exchange for this beat. It must follow naturally from the transcript (no repeating facts already covered unless planting "asked and answered"), and the witness may only know what the case file says they know (unless planting a personal-knowledge, speculation, or unfair-extrapolation problem).
${plantLine}
Answers are 1-4 sentences of natural speech.${cf.examinationType === 'CROSS' ? ' Cross questions are short and leading (that is proper on cross).' : ' Direct questions are open-ended (who/what/where/when/how/describe), unless planting leading.'}

Objection ids available:
${objectionMenu(ctx)}

Return JSON:
{
 "question": "...",
 "answer": "...",
 "questionIssue": null | {"objectionId":"...","rule":"rule number","explanation":"1-2 sentences why the question is objectionable","colorableResponse":"the best argument examining counsel could make in response, or 'none'"},
 "answerIssue": null | {same shape, about the answer}
}
Only list an issue if a competent judge would sustain the objection. If you planted a problem, it must appear in the matching issue field.`;

  return callJSON({ system: ENGINE_SYSTEM + '\n\n' + rulesBlock(ctx), prompt, maxTokens: 900 }, v => {
    const o = obj(v);
    const q = str(o.question);
    const a = str(o.answer);
    if (!q || !a) throw new Error('Incomplete exchange');
    return {
      id: crypto.randomUUID(),
      beatId: beat.id,
      question: q.replace(/^Q[:.]\s*/i, ''),
      answer: a.replace(/^A[:.]\s*/i, ''),
      questionIssue: parseIssue(o.questionIssue, ctx),
      answerIssue: parseIssue(o.answerIssue, ctx),
    };
  });
}

/** For scripted mode: build an answer key for a user-supplied exchange. */
export async function analyzeExchange(ctx: RulesContext, qa: ScriptedQA, transcript: TranscriptEntry[]): Promise<{ questionIssue: IssueKey | null; answerIssue: IssueKey | null }> {
  const prompt = `You are an evidence professor building an answer key for a scripted ${ctx.examType.toLowerCase()} examination.
TRANSCRIPT SO FAR:
${transcriptBlock(transcript)}

NEXT EXCHANGE:
Q: ${qa.question}
A: ${qa.answer}

Objection ids available:
${objectionMenu(ctx)}

Identify whether a competent judge would sustain an objection to the question and/or the answer. Be strict: only flag genuine problems.
Return JSON: {"questionIssue": null | {"objectionId","rule","explanation","colorableResponse"}, "answerIssue": null | {...}}`;
  return callJSON({ system: ENGINE_SYSTEM + '\n\n' + rulesBlock(ctx), prompt, maxTokens: 500, tier: 'fast' }, v => {
    const o = obj(v);
    return { questionIssue: parseIssue(o.questionIssue, ctx), answerIssue: parseIssue(o.answerIssue, ctx) };
  });
}

/* ------------------------------------------------------------------ */
/* 4. Opposing counsel responds to the student's objection             */
/* ------------------------------------------------------------------ */

function issueFor(ex: KeyedExchange, target: ObjectionTarget): IssueKey | null {
  return target === 'QUESTION' ? ex.questionIssue : ex.answerIssue;
}

export async function generateCounselResponse(
  ctx: RulesContext,
  cf: CaseFile | null,
  ex: KeyedExchange,
  target: ObjectionTarget,
  objectionText: string,
  transcript: TranscriptEntry[]
): Promise<CounselResponse> {
  const key = issueFor(ex, target);
  const pushHard = Math.random() < 0.5;
  const prompt = `${cf ? caseBlock(cf) : `This is a ${ctx.examType.toLowerCase()} examination.`}

TRANSCRIPT:
${transcriptBlock(transcript)}

The student (opposing counsel) objected to the ${target.toLowerCase()}: "${target === 'QUESTION' ? ex.question : ex.answer}"
Student's objection (may be a speech transcript): "${objectionText}"

CONFIDENTIAL ANSWER KEY: ${key
    ? `The ${target.toLowerCase()} IS objectionable: ${key.objectionName} (Rule ${key.rule}). ${key.explanation} Best available response: ${key.colorableResponse}`
    : `The ${target.toLowerCase()} is PROPER. No valid objection applies.`}

You are the examining attorney responding to the objection, speaking to the judge. Decide your stance like a skilled, ethical trial lawyer:
- If the objection is wrong or names the wrong ground: ARGUE. Explain concisely why it is proper; if the student named the wrong rule, point that out.
- If the objection is right and there is a colorable response (hearsay exception or non-hearsay purpose, foundation is coming, relevance link, opened the door, etc.): ${pushHard ? 'ARGUE it firmly.' : 'ARGUE it, or REPHRASE if the response is weak.'}
- If the objection is right and there is no real response: ${target === 'QUESTION' ? 'REPHRASE ("I\'ll rephrase, Your Honor.")' : 'WITHDRAW (e.g. "No objection to striking it, Your Honor.")'}.
Speak in 1-3 sentences, starting "Your Honor," — natural spoken courtroom language, cite a rule number only when it helps. Never reveal the answer key.

Return JSON: {"stance":"ARGUE"|"REPHRASE"|"WITHDRAW","speech":"..."}`;

  return callJSON({ system: ENGINE_SYSTEM + '\n\n' + rulesBlock(ctx), prompt, maxTokens: 400 }, v => {
    const o = obj(v);
    const stance = o.stance === 'REPHRASE' || o.stance === 'WITHDRAW' ? o.stance : 'ARGUE';
    const speech = str(o.speech);
    if (!speech) throw new Error('Empty counsel response');
    return { stance, speech };
  });
}

/* ------------------------------------------------------------------ */
/* 5. Judge rules and grades the student                               */
/* ------------------------------------------------------------------ */

export async function generateRulingAndGrade(
  ctx: RulesContext,
  cf: CaseFile | null,
  ex: KeyedExchange,
  target: ObjectionTarget,
  objectionText: string,
  counsel: CounselResponse,
  rebuttalText: string | undefined,
  transcript: TranscriptEntry[]
): Promise<Grade> {
  const key = issueFor(ex, target);
  const prompt = `${cf ? caseBlock(cf) : `This is a ${ctx.examType.toLowerCase()} examination.`}

TRANSCRIPT:
${transcriptBlock(transcript)}

OBJECTED-TO ${target}: "${target === 'QUESTION' ? ex.question : ex.answer}"
STUDENT'S OBJECTION: "${objectionText}"
EXAMINING COUNSEL (${counsel.stance}): "${counsel.speech}"
STUDENT'S REBUTTAL: ${rebuttalText ? `"${rebuttalText}"` : '(none)'}

ANSWER KEY (from the case designer): ${key
    ? `Objectionable — ${key.objectionName}, Rule ${key.rule}. ${key.explanation} Counsel's best response: ${key.colorableResponse}`
    : 'Proper — no valid objection.'}

You are the presiding judge and also the student's evidence coach.
RULING: Rule as a correct judge would under the governing rules. The answer key is strong evidence but you may depart from it if the arguments reveal it is wrong (e.g. a valid exception counsel raised). If counsel withdrew or rephrased, sustain. If the student's stated ground is wrong but a different valid ground exists, a real judge would usually overrule the objection as stated — do so, and teach the right ground.
SPOKEN RULING: what you say from the bench, 1-2 short sentences ("Sustained. The answer is stricken." / "Overruled. It goes to his state of mind; you may answer.").
GRADE the student:
- identification 0-4: did they spot a real problem and name the correct ground? (4 correct ground; 2 right problem, imprecise label; 0 no valid problem or wrong ground)
- citation 0-2: correct rule cited (1 if close or no number but correct rule concept)
- argument 0-2: specific, concise reasoning tied to these facts
- rebuttal 0-2 or null if no rebuttal: did it answer counsel's actual argument?
FEEDBACK: 2-4 sentences in a coach's voice, second person: what worked, what to fix, and the key concept.
MODEL OBJECTION: the one-line objection an expert would have made, or "No objection — let it in." if proper.

Return JSON:
{"ruling":"SUSTAINED"|"OVERRULED","spokenRuling":"...","shouldHaveObjected":true|false,"bestObjection":"name or 'None'","rule":"rule number or ''","scores":{"identification":0,"citation":0,"argument":0,"rebuttal":null},"feedback":"...","modelObjection":"..."}`;

  return callJSON({ system: ENGINE_SYSTEM + '\n\n' + rulesBlock(ctx), prompt, maxTokens: 700 }, v => {
    const o = obj(v);
    const s = obj(o.scores);
    const rebuttal = s.rebuttal === null || s.rebuttal === undefined || !rebuttalText ? null : clamp(s.rebuttal, 0, 2);
    const scores = {
      identification: clamp(s.identification, 0, 4),
      citation: clamp(s.citation, 0, 2),
      argument: clamp(s.argument, 0, 2),
      rebuttal,
    };
    const raw = scores.identification + scores.citation + scores.argument + (rebuttal ?? 0);
    const max = 8 + (rebuttal === null ? 0 : 2);
    const spoken = str(o.spokenRuling);
    const ruling = o.ruling === 'SUSTAINED' ? 'SUSTAINED' : 'OVERRULED';
    return {
      ruling,
      spokenRuling: spoken || (ruling === 'SUSTAINED' ? 'Sustained.' : 'Overruled.'),
      shouldHaveObjected: o.shouldHaveObjected === true,
      bestObjection: str(o.bestObjection, 'None'),
      rule: str(o.rule),
      scores,
      total: Math.round((raw / max) * 100) / 10,
      feedback: str(o.feedback),
      modelObjection: str(o.modelObjection),
    };
  });
}

/* ------------------------------------------------------------------ */
/* Scripted Q&A parsing (no API)                                       */
/* ------------------------------------------------------------------ */

export function parseScript(scriptText: string): ScriptedQA[] {
  const lines = scriptText.split('\n').filter(line => line.trim());
  const qaList: ScriptedQA[] = [];
  let currentQ = '';
  let order = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^Q[:.]\s*/i.test(trimmed)) {
      currentQ = trimmed.replace(/^Q[:.]\s*/i, '').trim();
    } else if (/^A[:.]\s*/i.test(trimmed) && currentQ) {
      qaList.push({ id: crypto.randomUUID(), question: currentQ, answer: trimmed.replace(/^A[:.]\s*/i, '').trim(), order: order++ });
      currentQ = '';
    }
  }
  return qaList;
}
