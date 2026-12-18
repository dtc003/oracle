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
  CaseLaw,
  PlannedIssue,
  WitnessArchetype,
} from '../types';
import { AMTA_RULES_TEXT, AMTA_RULES_VERSION } from '../content/amtaRules';
import { getObjectionTypes, getObjectionType, ruleLabel } from './rules';
import { ARCHETYPES, structureFor } from '../content/examStructures';
import { findExemplar } from '../content/exemplars';

/* ------------------------------------------------------------------ */
/* Transport                                                           */
/* ------------------------------------------------------------------ */

type Tier = 'fast' | 'smart';

export async function callAI(opts: {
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
  const text = await response.text();
  if (text.includes('[[STREAM_ERROR]]')) throw new Error('The AI response was interrupted. Please try again.');
  return text.trim();
}

export async function callJSON<T>(opts: Parameters<typeof callAI>[0], validate: (v: unknown) => T, retries = 1): Promise<T> {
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
export const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v.trim() : fallback);
export const arr = <T>(v: unknown, map: (x: unknown) => T): T[] => (Array.isArray(v) ? v.map(map) : []);
export const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});
export const clamp = (n: unknown, lo: number, hi: number): number => {
  const x = typeof n === 'number' ? n : Number(n);
  return Number.isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x))) : lo;
};

/** How much of an upload goes to the model. Set high enough that a full rules book or case-law packet is never cut. */
export const RULES_LIMIT = 220_000;
export const CASE_LAW_LIMIT = 120_000;
/** About 330 dense pages. Packets this big are read once by the fast model and narrowed (see focusMaterials). */
export const CASE_MATERIALS_LIMIT = 1_000_000;
/** Packets up to this size are sent to the main model whole. */
export const DIRECT_MATERIALS_LIMIT = 150_000;

const focusCache = new Map<string, Promise<string>>();

/**
 * Big case packets: have the fast, long-context model pull out, verbatim, the parts that matter for this task
 * (the witness's statement, exhibits, stipulations, instructions, case law), so later calls stay fast and cheap
 * and nothing past an arbitrary cutoff is lost. Small packets are returned unchanged.
 */
export async function focusMaterials(materials: string, focus: string): Promise<string> {
  const text = materials.slice(0, CASE_MATERIALS_LIMIT);
  if (text.length <= DIRECT_MATERIALS_LIMIT) return text;
  const key = `${focus}|${text.length}|${text.slice(0, 200)}|${text.slice(-200)}`;
  if (!focusCache.has(key)) {
    const prompt = [
      `Below is a full mock trial case packet (about ${Math.round(text.length / 3000)} pages). Extract what is needed for: ${focus}.`,
      '',
      'Copy VERBATIM, with headings saying where each part came from:',
      '1. CASE OVERVIEW: caption, parties, charges or claims, and the core dispute (you may summarize this part in under 150 words).',
      '2. The full statement, affidavit, deposition, or report of the witness(es) named in the task. Every word, never summarized.',
      '3. Every exhibit that witness wrote, received, appears in, or could identify (verbatim if short; otherwise its title and the relevant passages verbatim).',
      '4. Stipulations, and any special instructions about this witness.',
      '5. Jury instructions that define the claims, charges, or defenses (verbatim).',
      '6. Case law and legal authority (verbatim).',
      '7. A one-line list of every other witness and their role.',
      'If the task names no witness, include the statement of the witness that best fits the task and say who you chose.',
      'If the task is an opening or closing, include instead a faithful summary of every witness\'s key testimony with their most important lines quoted verbatim, plus the full exhibit list.',
      '',
      'CASE PACKET:',
      '<<<',
      text,
      '>>>',
    ].join('\n');
    const job = callAI({
      tier: 'fast',
      maxTokens: 16000,
      system: 'You prepare mock trial case packets for an evidence coach. You copy text verbatim; you never summarize sworn statements or invent facts.',
      prompt,
    })
      .then(out => (out.length > 2000
        ? `[Relevant parts of a ${text.length.toLocaleString()}-character case packet, extracted verbatim]\n${out}`
        : text.slice(0, DIRECT_MATERIALS_LIMIT)))
      .catch(() => text.slice(0, DIRECT_MATERIALS_LIMIT));
    focusCache.set(key, job);
  }
  return focusCache.get(key)!;
}

/* ------------------------------------------------------------------ */
/* Shared context                                                      */
/* ------------------------------------------------------------------ */

export interface RulesContext {
  ruleset: RulesetType;
  examType: ExaminationType;
  customRules?: CustomRules;
  caseLaw?: CaseLaw;
}

/** Controlling authority the user attached, injected into every prompt. */
export function caseLawBlock(ctx: RulesContext): string {
  if (!ctx.caseLaw?.text) return '';
  return `\n\nCASE LAW for this case, provided by the user as persuasive authority. How to weigh it:
- It may extend, refine, or even override the plain text of the rules of evidence when it is squarely on point.
- BUT a good-faith, well-reasoned argument grounded in the rules of evidence is itself very compelling and may defeat a case-law argument, especially where the case is distinguishable, is dicta, or is stretched beyond its facts.
- Reward the better-reasoned position. Neither the rules nor the case law is an automatic trump. Apply the authority honestly, never invent holdings beyond what the text supports, and name the case when you rely on it.
"""\n${ctx.caseLaw.name ? `[${ctx.caseLaw.name}]\n` : ''}${ctx.caseLaw.text.slice(0, CASE_LAW_LIMIT)}\n"""`;
}

function systemFor(ctx: RulesContext): string {
  return ENGINE_SYSTEM + '\n\n' + rulesBlock(ctx) + caseLawBlock(ctx);
}

export function rulesBlock(ctx: RulesContext): string {
  if (ctx.ruleset === 'CUSTOM' && ctx.customRules?.text) {
    return `GOVERNING RULES OF EVIDENCE: "${ctx.customRules.name}" (uploaded by the user; these are authoritative — cite their rule numbers, and if a concept below is numbered differently in these rules, use their number):
"""
${ctx.customRules.text.slice(0, RULES_LIMIT)}
"""`;
  }
  return `GOVERNING RULES OF EVIDENCE: American Mock Trial Association, Midlands Rules of Evidence (official text, updated ${AMTA_RULES_VERSION}). These are authoritative: apply them exactly, cite their rule numbers, and note where Midlands departs from the Federal Rules (e.g. Rule 611(b): the initial cross is not limited to the scope of direct). Unfair extrapolation is governed by the AMTA competition rulebook, not these rules.
"""
${AMTA_RULES_TEXT}
"""`;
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
WITNESS: ${cf.witness.name}, ${cf.witness.role} (${ARCHETYPES[cf.witness.archetype]?.label ?? 'witness'}), called by ${cf.witness.calledBy}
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

/** List the witnesses in an uploaded case packet so the user can pick who to examine. */
export async function extractWitnesses(materials: string): Promise<{ name: string; role: string; archetype: WitnessArchetype }[]> {
  const prompt = `From these case materials, list every witness who has a witness statement or affidavit and could be called to testify. For each, give their name, their role in the case, and the best-fitting category.
Categories: LAY (bystander/eyewitness), PARTY (a plaintiff/defendant or their principal), CHARACTER (reputation/opinion witness), EXPERT (qualified expert), POLICE (officer/investigator).
CASE MATERIALS:
"""
${materials.slice(0, CASE_MATERIALS_LIMIT)}
"""
Return JSON: {"witnesses":[{"name":"...","role":"...","archetype":"LAY|PARTY|CHARACTER|EXPERT|POLICE"}]}. Only real people who testify; skip attorneys and the judge.`;
  try {
    return await callJSON({ system: 'You extract witness lists from mock trial case files. Respond with JSON only.', prompt, maxTokens: 700, tier: 'fast' }, v => {
      const o = obj(v);
      const valid = new Set(['LAY', 'PARTY', 'CHARACTER', 'EXPERT', 'POLICE']);
      return arr(o.witnesses, x => {
        const w = obj(x);
        const a = str(w.archetype).toUpperCase();
        return { name: str(w.name), role: str(w.role), archetype: (valid.has(a) ? a : 'LAY') as WitnessArchetype };
      }).filter(w => w.name);
    });
  } catch {
    return [];
  }
}

export async function generateCaseFile(
  ctx: RulesContext,
  opts: {
    archetype: WitnessArchetype;
    caseType?: CaseType | 'RANDOM';
    seed?: { claims: string; keyFacts: string; parties: Record<string, string | undefined>; caseType: CaseType; materials?: string; witnessName?: string };
  }
): Promise<CaseFile> {
  const examType = ctx.examType;
  const seed = opts.seed;
  const arch = ARCHETYPES[opts.archetype];
  const materials = seed?.materials && seed.materials.trim().length > 200
    ? await focusMaterials(seed.materials, seed.witnessName
      ? `building a ${examType.toLowerCase()} examination of the witness ${seed.witnessName}`
      : `building a ${examType.toLowerCase()} examination of one witness who fits this description: ${arch.label}`)
    : '';
  const typeLine = materials
    ? `Build the case file from the user's UPLOADED CASE MATERIALS below. Read them and extract the real parties, charges/claims, timeline, exhibits, and this witness's actual account. Stay faithful to the materials; do not invent material facts that contradict them. If the materials include case law, capture it in the caseLaw field.\nUPLOADED CASE MATERIALS:\n"""\n${materials}\n"""`
    : seed
    ? `Build the case file from the user's case: type ${seed.caseType}; parties ${JSON.stringify(seed.parties)}; claims/charges: ${seed.claims}; facts: ${seed.keyFacts}. Stay faithful to these facts; fill gaps plausibly.`
    : opts.caseType && opts.caseType !== 'RANDOM'
      ? `Invent an original ${opts.caseType.toLowerCase()} case.`
      : 'Invent an original case; choose civil or criminal at random.';

  const prompt = `${typeLine}
Settings vary widely (pick something fresh: e.g. a restaurant kitchen fire, a youth soccer injury, a cryptocurrency theft, a construction-site fall, a pharmacy error, a hit-and-run, a breach of a band's management contract, a burglary of a vintage guitar shop). Avoid famous cases and real people.

${seed?.materials && seed.witnessName
    ? `THE WITNESS must be ${seed.witnessName}, exactly as they appear in the uploaded materials. Use that specific person: their real name, role, and sworn statement/affidavit, and only what they personally know and do not know from the materials. Do not substitute or invent a different witness. Treat them structurally as a ${arch.label} for a ${examType} examination.`
    : `THE WITNESS must be a ${arch.label.toUpperCase()}: ${arch.witnessBrief}`}
Design the case file for evidence practice with this witness: their knowledge should create natural openings for these problems: ${arch.naturalIssues.join(', ')}. Include things others told the witness, things the witness did NOT perceive, and at least one document or recording exhibit the witness can identify.${opts.archetype === 'EXPERT' ? ' Include the expert\'s CV highlights and written report as exhibits.' : ''}${opts.archetype === 'POLICE' ? ' Include the officer\'s incident report as an exhibit.' : ''}${opts.archetype === 'CHARACTER' ? ' Make a pertinent character trait of a party genuinely at issue (e.g. honesty in a fraud case, peacefulness in an assault case), and give the witness knowledge of some specific past acts.' : ''}
The examination will be a ${examType} examination of this witness.

Return JSON:
{
 "caption": "Party v. Party" or "State v. Name",
 "caseType": "CIVIL" | "CRIMINAL",
 "summary": "3-4 sentences: what happened and what is disputed",
 "keyFacts": ["6-9 specific facts with names, dates, times, places"],
 "exhibits": [{"id":"Exhibit 1","title":"...","description":"..."}],
 "witness": {
   "name": "...", "role": "specific role, e.g. 'accident reconstructionist', 'store manager', 'responding officer'", "calledBy": "party that calls this witness",
   "voice": "MALE" | "FEMALE",
   "background": "2-3 sentences${opts.archetype === 'EXPERT' ? ' including degrees, years of experience, and certifications' : ''}",
   "personalKnowledge": ["5-8 things the witness personally saw/heard/did${opts.archetype === 'EXPERT' ? ' or reviewed/tested' : ''}"],
   "doesNotKnow": ["3-5 things the witness did not perceive but may have heard about or might guess at"],
   "statement": "First-person sworn ${opts.archetype === 'EXPERT' ? 'report summary' : 'witness statement'}, 250-350 words, specific and consistent with the facts. Include at least one thing someone else told the witness."
 },
 "examiningParty": "${examType === 'DIRECT' ? 'the party who called the witness' : 'the opposing party'} (name it)",
 "caseLaw": "If the user's provided case materials contain case law, judicial opinions, or controlling authority, copy the relevant holdings verbatim here. Otherwise an empty string."
}`;

  return callJSON({ system: systemFor(ctx), prompt, maxTokens: 2500 }, v => {
    const o = obj(v);
    const w = obj(o.witness);
    const cf: CaseFile = {
      caption: str(o.caption, 'Untitled Case'),
      caseType: o.caseType === 'CRIMINAL' ? 'CRIMINAL' : 'CIVIL',
      summary: str(o.summary),
      keyFacts: arr(o.keyFacts, x => str(x)).filter(Boolean),
      exhibits: arr(o.exhibits, x => { const e = obj(x); return { id: str(e.id, 'Exhibit'), title: str(e.title), description: str(e.description) }; }),
      witness: {
        archetype: opts.archetype,
        name: str(w.name, 'The Witness'),
        role: str(w.role, arch.label),
        calledBy: str(w.calledBy),
        voice: w.voice === 'MALE' ? 'MALE' : 'FEMALE',
        background: str(w.background),
        personalKnowledge: arr(w.personalKnowledge, x => str(x)),
        doesNotKnow: arr(w.doesNotKnow, x => str(x)),
        statement: str(w.statement),
      },
      examinationType: examType,
      examiningParty: str(o.examiningParty, 'counsel'),
      embeddedCaseLaw: str(o.caseLaw),
    };
    if (!cf.summary || !cf.witness.statement || cf.keyFacts.length < 3) throw new Error('Incomplete case file');
    return cf;
  });
}

/* ------------------------------------------------------------------ */
/* 2. The whole examination, written up front                          */
/* ------------------------------------------------------------------ */

/** Pick which issues to plant, weighted toward problems natural for this witness and the student's weak spots. */
export function chooseIssues(ctx: RulesContext, archetype: WitnessArchetype, count: number, weakIds: string[] = [], focusIds: string[] = []): PlannedIssue[] {
  const types = getObjectionTypes(ctx.ruleset, ctx.examType);
  const natural = ARCHETYPES[archetype].naturalIssues;
  const pool: string[] = [];
  types.forEach(t => {
    const w = focusIds.length
      ? (focusIds.includes(t.id) ? 12 : (natural.includes(t.id) ? 1 : 0))
      : (natural.includes(t.id) ? 4 : 1) + (weakIds.includes(t.id) ? 3 : 0);
    for (let i = 0; i < w; i++) pool.push(t.id);
  });
  const picked: PlannedIssue[] = [];
  const used = new Map<string, number>();
  let guard = 0;
  while (picked.length < count && pool.length && guard++ < 500) {
    const id = pool[Math.floor(Math.random() * pool.length)];
    if ((used.get(id) ?? 0) >= (focusIds.includes(id) ? 4 : 2)) continue;
    used.set(id, (used.get(id) ?? 0) + 1);
    const t = types.find(x => x.id === id)!;
    const target: ObjectionTarget = t.target === 'EITHER' ? (Math.random() < 0.5 ? 'QUESTION' : 'ANSWER') : t.target;
    picked.push({ objectionId: id, target });
  }
  return picked;
}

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

export async function generateExamination(
  ctx: RulesContext,
  cf: CaseFile,
  issues: PlannedIssue[],
  length = 14,
  loaded = false
): Promise<ExamPlan> {
  const archetype = cf.witness.archetype;
  const structure = structureFor(archetype, cf.examinationType);
  const exemplar = findExemplar(archetype, cf.examinationType);
  const issueList = issues.map(i => {
    const t = getObjectionType(i.objectionId)!;
    return `- ${t.id} (${t.name}) in the ${i.target.toLowerCase()}`;
  }).join('\n');

  const prompt = `${caseBlock(cf)}

Write the COMPLETE ${cf.examinationType.toLowerCase()} examination of this ${ARCHETYPES[archetype].label.toLowerCase()}, as a prepared trial attorney would actually conduct it: ${length} question-and-answer exchanges that build on each other.

STRUCTURE (chapters, in order; give each 1-4 exchanges):
${structure.map((c, i) => `${i + 1}. ${c}`).join('\n')}
${exemplar ? `\nSTYLE MODEL — a real ${exemplar.examType.toLowerCase()} examination. Match its question form, pacing, transitions, and level of detail. Do NOT copy its facts:\n"""\n${exemplar.text.slice(0, 12000)}\n"""\n` : ''}
CRAFT:
- ${cf.examinationType === 'DIRECT'
    ? 'Direct: open-ended questions (who, what, where, when, describe, explain), headline transitions between chapters ("Let\'s talk about the night of March 3rd."), looping key phrases from prior answers. The witness tells the story.'
    : 'Cross: short, single-fact leading questions the witness must agree with, one fact per question, building each chapter to a point. Do not ask the ultimate question.'}
- Each question follows from the previous answer. No exchange repeats a fact already established (unless planting asked-and-answered).
- Answers are natural speech, 1-4 sentences${cf.examinationType === 'CROSS' ? ' (on cross usually short: "Yes." "That\'s right." with occasional pushback)' : ''}, and consistent with the case file. The witness only knows what the case file says (unless a planted problem requires otherwise).

PLANTED PROBLEMS — place each exactly once, in the exchange where it would arise most naturally, never two in one exchange. ${loaded
    ? 'DRILL MODE: make each planted problem clear and recognizable — a well-trained student should be able to spot and name it. Keep them realistic, never cartoonish or announced, but do not bury them. The remaining exchanges stay clean.'
    : 'Make each genuine and clear to a trained ear, but true-to-trial and never cartoonish or announced. Every other exchange must be CLEAN (no sustainable objection).'}
${issueList || '(none)'}

Objection ids available:
${objectionMenu(ctx)}

Return JSON:
{
 "theory": "one sentence: what this examination is trying to prove",
 "chapters": [{"id":1,"title":"short chapter title","purpose":"what it establishes"}],
 "exchanges": [
   {"chapter":1,"question":"...","answer":"...",
    "questionIssue": null | {"objectionId":"...","rule":"rule number","explanation":"1-2 sentences why it is objectionable","colorableResponse":"best response for examining counsel, or 'none'"},
    "answerIssue": null | {same shape}}
 ]
}
Only fill an issue field if a competent judge would sustain the objection. Every planted problem must appear in the matching issue field.`;

  return callJSON({ system: systemFor(ctx), prompt, maxTokens: 7000 }, v => {
    const o = obj(v);
    const beats: ExamBeat[] = arr(o.chapters, x => {
      const c = obj(x);
      return { id: Number(c.id) || 0, topic: str(c.title), purpose: str(c.purpose), plannedIssue: null } as ExamBeat;
    }).filter(b => b.topic).map((b, i) => ({ ...b, id: i + 1 }));
    const exchanges: KeyedExchange[] = arr(o.exchanges, x => {
      const e = obj(x);
      return {
        id: crypto.randomUUID(),
        beatId: Math.max(1, Math.min(beats.length || 1, Number(e.chapter) || 1)),
        question: str(e.question).replace(/^Q[:.]\s*/i, ''),
        answer: str(e.answer).replace(/^A[:.]\s*/i, ''),
        questionIssue: parseIssue(e.questionIssue, ctx),
        answerIssue: parseIssue(e.answerIssue, ctx),
      };
    }).filter(e => e.question && e.answer);
    if (exchanges.length < Math.min(8, length)) throw new Error('Examination too short');
    return { theory: str(o.theory), beats, exchanges };
  }, 1);
}

/** After a sustained objection to a question, examining counsel rephrases. */
export async function generateRephrase(
  ctx: RulesContext,
  cf: CaseFile,
  ex: KeyedExchange,
  ruling: string,
  transcript: TranscriptEntry[]
): Promise<KeyedExchange> {
  const prompt = `${caseBlock(cf)}

TRANSCRIPT SO FAR:
${transcriptBlock(transcript)}

The objection to this question was SUSTAINED (${ruling}): "${ex.question}"
The witness had been about to answer: "${ex.answer}"

Write examining counsel's properly rephrased question (fixing the problem) and the witness's answer, eliciting the same information in admissible form. The exchange must be CLEAN.
Return JSON: {"question":"...","answer":"..."}`;
  return callJSON({ system: systemFor(ctx), prompt, maxTokens: 400 }, v => {
    const o = obj(v);
    const q = str(o.question), a = str(o.answer);
    if (!q || !a) throw new Error('Incomplete rephrase');
    return { id: crypto.randomUUID(), beatId: ex.beatId, question: q, answer: a, questionIssue: null, answerIssue: null };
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
  return callJSON({ system: systemFor(ctx), prompt, maxTokens: 500, tier: 'fast' }, v => {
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
  const pushHard = Math.random() < 0.3;
  const prompt = `${cf ? caseBlock(cf) : `This is a ${ctx.examType.toLowerCase()} examination.`}

TRANSCRIPT:
${transcriptBlock(transcript)}

The student (opposing counsel) objected to the ${target.toLowerCase()}: "${target === 'QUESTION' ? ex.question : ex.answer}"
Student's objection (may be a speech transcript): "${objectionText}"

CONFIDENTIAL ANSWER KEY: ${key
    ? `The ${target.toLowerCase()} IS objectionable: ${key.objectionName} (Rule ${key.rule}). ${key.explanation} Best available response: ${key.colorableResponse}`
    : `The ${target.toLowerCase()} is PROPER. No valid objection applies.`}

You are the examining attorney responding to the objection, speaking to the judge. If the provided case law supports admissibility, cite it by name to strengthen your position — but a clean rules-based objection can still beat it, so do not overclaim. Decide your stance like a skilled, ethical trial lawyer:
- If the objection is wrong or names the wrong ground: ARGUE. Explain concisely why it is proper; if the student named the wrong rule, point that out.
- If the objection is right and there is a genuinely colorable response (hearsay exception or non-hearsay purpose, foundation is coming, relevance link, opened the door, etc.): ${pushHard ? 'ARGUE it.' : 'ARGUE only if the response is real; otherwise REPHRASE or concede.'}
- If the objection is right and there is no real response: concede — ${target === 'QUESTION' ? 'REPHRASE ("I\'ll rephrase, Your Honor.")' : 'WITHDRAW (e.g. "No objection to striking it, Your Honor.")'}. Do not argue a losing point.
Speak in 1-3 sentences, starting "Your Honor," — natural spoken courtroom language, cite a rule number only when it helps. Never reveal the answer key.

Return JSON: {"stance":"ARGUE"|"REPHRASE"|"WITHDRAW","speech":"..."}`;

  return callJSON({ system: systemFor(ctx), prompt, maxTokens: 400 }, v => {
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
RULING: Rule as a correct judge would under the governing rules. Weigh any provided case law as persuasive authority per the authority note: on-point case law can override the rules, but a sound good-faith rules argument can defeat a case-law argument. Credit the student for correctly invoking EITHER a rule or the case law, and especially for rebutting a case-law argument with a strong rules argument. Name any case you rely on. The answer key is strong evidence but you may depart from it if the arguments reveal it is wrong (e.g. a valid exception counsel raised). If counsel withdrew or rephrased, sustain. FAIRNESS: when the exchange IS objectionable per the answer key and the student's objection identifies that real problem, SUSTAIN — even if their label or rule number is imperfect — and teach the precise ground in your feedback. Overrule only when (a) the exchange is actually proper and the objection lacks merit, (b) counsel raised a genuine, applicable exception or response that truly defeats it, or (c) the student named a clearly wrong ground and missed the real problem entirely. Do NOT overrule a substantively correct objection on a technicality, and do not side with counsel just because counsel argued. On a close call where the objection is made in good faith on a real issue, lean toward sustaining.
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

  return callJSON({ system: systemFor(ctx), prompt, maxTokens: 700 }, v => {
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
