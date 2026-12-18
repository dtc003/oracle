import { auth } from './firebase';
import { DIRECT_MATERIALS_LIMIT, RulesContext, focusMaterials, arr, callJSON, caseLawBlock, clamp, obj, rulesBlock, str } from './ai';

/* ------------------------------------------------------------------ */
/* Credits (server-enforced: one free check per account, Pro unlimited) */
/* ------------------------------------------------------------------ */

export interface CreditStatus { pro: boolean; used: number; limit: number | null; remaining: number | null }

async function credit(action: 'status' | 'consume' | 'complete' | 'refund'): Promise<CreditStatus & { ok?: boolean; error?: string }> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Please sign in to check your content.');
  const res = await fetch('/api/content-credit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ action }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 402) return { ...data, ok: false };
  if (!res.ok) throw new Error(data.error || 'Could not reach the server.');
  return data;
}

export const creditStatus = () => credit('status');

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type ContentKind = 'DIRECT' | 'CROSS' | 'OPENING' | 'CLOSING' | 'OTHER';

export const CONTENT_KINDS: { id: ContentKind; label: string; hint: string }[] = [
  { id: 'DIRECT', label: 'Direct examination', hint: 'Your questions and the witness\'s prepared answers.' },
  { id: 'CROSS', label: 'Cross-examination', hint: 'Your questions, with expected answers if you have them.' },
  { id: 'OPENING', label: 'Opening statement', hint: 'Checked for argument, facts outside the record, and more.' },
  { id: 'CLOSING', label: 'Closing argument', hint: 'Checked for misstating evidence, vouching, and more.' },
  { id: 'OTHER', label: 'Something else', hint: 'Redirect, a witness outline, a single chapter.' },
];

export interface ContentFlag {
  id: string;
  line: number;
  quote: string;
  kind: 'LIKELY' | 'CREATIVE';
  objection: string;
  rule: string;
  target: 'QUESTION' | 'ANSWER' | 'STATEMENT';
  /** 1-5: how likely opposing counsel is to raise it. */
  raised: number;
  /** 1-5: how likely a judge is to sustain it if raised. */
  sustained: number;
  why: string;
  responses: string[];
}

export interface FlagFix { rewrite: string; grade: 'FULL_FIX' | 'PARTIAL_FIX'; note: string }

export interface ThreadMsg { role: 'student' | 'coach'; text: string; verdict?: 'FIXED' | 'PARTIAL' | 'NOT_FIXED' | 'NEW_ISSUE' | null }

export interface CheckResult { summary: string; strengths: string[]; flags: ContentFlag[] }

export interface CheckInput {
  kind: ContentKind;
  side: string;
  witness: string;
  content: string;
  caseName: string;
  caseText: string;
  /** The packet narrowed to what this check needs (the whole packet when it is small). Kept with saved checks. */
  caseFocus?: string;
}

export const CONTENT_LIMIT = 40_000;

/* ------------------------------------------------------------------ */
/* Prompts                                                             */
/* ------------------------------------------------------------------ */

const CHECK_SYSTEM = `You are a veteran mock trial coach and evidence judge reviewing a student's prepared material before competition.
You know the governing rules of evidence below exactly, and you know how opposing counsel actually behave in rounds: what they object to, what judges sustain, and what wins the argument.
Be specific, accurate, and honest: do not invent problems, and do not miss real ones. Always respond with a single JSON object and nothing else.`;

function systemFor(ctx: RulesContext): string {
  return CHECK_SYSTEM + '\n\n' + rulesBlock(ctx) + caseLawBlock(ctx);
}

/** Number the content so flags can point at exact lines. */
export function contentLines(content: string): string[] {
  return content.replace(/\r\n/g, '\n').split('\n');
}

function numbered(content: string): string {
  return contentLines(content).map((l, i) => (l.trim() ? `L${i + 1}: ${l}` : '')).filter(Boolean).join('\n');
}

const KIND_GUIDE: Record<ContentKind, string> = {
  DIRECT: 'A direct examination. Check every question (leading, narrative, compound, calls for speculation, lack of foundation, assumes facts, etc.) and every prepared answer (hearsay, lay or expert opinion, personal knowledge, character, unfair extrapolation beyond the witness\'s materials, non-responsive, 403, etc.).',
  CROSS: 'A cross-examination. Leading is allowed. Check for argumentative, compound, asked and answered, assumes facts not in evidence, misstating the record, improper impeachment (608, 609, 613), questions that call for inadmissible answers, and (Midlands) the initial cross is NOT limited to the scope of direct.',
  OPENING: 'An opening statement. Check for argument (openings preview evidence; they do not argue inferences, credibility, or law), references to facts not in the case materials or that won\'t come in, personal opinion and vouching, golden-rule appeals, misstating the law, and mentioning inadmissible evidence.',
  CLOSING: 'A closing argument. Check for misstating or going beyond the evidence (facts not in the record), personal opinion and vouching, golden-rule appeals, burden-shifting, misstating the law or the jury instructions, appeals to passion or prejudice, and arguing excluded evidence.',
  OTHER: 'Prepared trial material. Identify what it is and check it accordingly.',
};

function focusFor(input: CheckInput): string {
  if (input.kind === 'OPENING' || input.kind === 'CLOSING') return `checking a ${input.kind === 'OPENING' ? 'opening statement' : 'closing argument'}${input.side ? ` for ${input.side}` : ''} against the whole record`;
  const exam = input.kind === 'CROSS' ? 'cross-examination' : 'direct examination';
  return input.witness ? `checking a ${exam} of the witness ${input.witness}` : `checking a ${exam}; work out which witness it is from this content: ${input.content.slice(0, 600)}`;
}

export async function runContentCheck(ctx: RulesContext, input: CheckInput): Promise<{ result: CheckResult; caseFocus: string }> {
  const reserved = await credit('consume');
  if (reserved.ok === false) throw Object.assign(new Error(reserved.error || 'Your free check has been used.'), { code: 'NO_CREDITS' });
  try {
    const caseFocus = input.caseText.trim() ? await focusMaterials(input.caseText, focusFor(input)) : '';
    const result = await analyze(ctx, { ...input, caseFocus });
    credit('complete').catch(() => {});
    return { result, caseFocus };
  } catch (e) {
    credit('refund').catch(() => {});
    throw e;
  }
}

async function analyze(ctx: RulesContext, input: CheckInput): Promise<CheckResult> {
  const materials = input.caseFocus ?? input.caseText;
  const caseBlock = materials.trim()
    ? `CASE MATERIALS ("${input.caseName}"). Use them to judge foundation, personal knowledge, and unfair extrapolation (a witness inventing material facts not in, or reasonably inferable from, their own materials):\n"""\n${materials}\n"""`
    : 'No case materials were provided. Do not flag unfair extrapolation unless the content itself shows it; mention in the summary that uploading the case would allow that check.';

  const prompt = `${caseBlock}

THE STUDENT'S CONTENT: ${KIND_GUIDE[input.kind]}
${input.side ? `Presented by: ${input.side}.` : ''}${input.witness ? ` Witness: ${input.witness}.` : ''}
Lines are numbered L1, L2, ...
"""
${numbered(input.content.slice(0, CONTENT_LIMIT))}
"""

Find the objections opposing counsel could raise.
1. LIKELY: every objection a competent opponent would plausibly raise, including ones that would be overruled but are likely to be made (the student needs a response ready). Skip only frivolous ones.
2. CREATIVE: 2-6 less obvious objections a sharp, aggressive opponent might try (a 403 angle, a 106 completeness demand, a 704(b) or 703 conduit argument, an 805 layer, a notice requirement, a scope or form angle). Still grounded in the rules.
For each flag:
- line: the L-number where it occurs; quote: the exact words from that line (copy verbatim, 3-25 words).
- target: QUESTION, ANSWER, or STATEMENT (for openings and closings).
- raised (1-5): how likely opposing counsel is to actually make it in a round. 5 = almost certain.
- sustained (1-5): how likely a typical mock trial judge is to sustain it if made, given the best response. 5 = almost certain.
- why: 1-3 sentences: what the problem is under which rule, in plain language.
- responses: 1-3 strong responses the student could give if it's raised (specific to these facts, starting "Your Honor,"), or, if there is no good response, say what to concede and how to rephrase on the fly.
Do NOT suggest rewrites; explain only.
Also give a 2-3 sentence summary of the overall risk, and 1-3 specific strengths.

Return JSON:
{"summary":"...","strengths":["..."],"flags":[{"line":12,"quote":"...","kind":"LIKELY"|"CREATIVE","objection":"Hearsay","rule":"802","target":"QUESTION"|"ANSWER"|"STATEMENT","raised":4,"sustained":3,"why":"...","responses":["Your Honor, ..."]}]}`;

  return callJSON({ system: systemFor(ctx), prompt, maxTokens: 7000 }, v => {
    const o = obj(v);
    const flags = arr(o.flags, x => {
      const f = obj(x);
      const target = f.target === 'ANSWER' ? 'ANSWER' : f.target === 'STATEMENT' ? 'STATEMENT' : 'QUESTION';
      return {
        id: crypto.randomUUID(),
        line: clamp(f.line, 1, 100000),
        quote: str(f.quote),
        kind: f.kind === 'CREATIVE' ? 'CREATIVE' : 'LIKELY',
        objection: str(f.objection, 'Objection'),
        rule: str(f.rule),
        target,
        raised: clamp(f.raised, 1, 5),
        sustained: clamp(f.sustained, 1, 5),
        why: str(f.why),
        responses: arr(f.responses, r => str(r)).filter(Boolean),
      } as ContentFlag;
    }).filter(f => f.why);
    return { summary: str(o.summary), strengths: arr(o.strengths, s => str(s)).filter(Boolean), flags };
  });
}

function flagBlock(input: CheckInput, f: ContentFlag): string {
  const lines = contentLines(input.content);
  const start = Math.max(0, f.line - 4), end = Math.min(lines.length, f.line + 2);
  return `CONTENT TYPE: ${CONTENT_KINDS.find(k => k.id === input.kind)?.label}${input.witness ? `; witness ${input.witness}` : ''}
SURROUNDING LINES:
${lines.slice(start, end).map((l, i) => `L${start + i + 1}: ${l}`).join('\n')}
FLAGGED (L${f.line}, ${f.target.toLowerCase()}): "${f.quote}"
ISSUE: ${f.objection} (Rule ${f.rule}). ${f.why}
Chance it's raised: ${f.raised}/5. Chance it's sustained: ${f.sustained}/5.`;
}

function caseExcerpt(input: CheckInput): string {
  const m = (input.caseFocus || input.caseText || '').slice(0, DIRECT_MATERIALS_LIMIT);
  return m.trim() ? `CASE MATERIALS:\n"""\n${m}\n"""\n\n` : '';
}

/** Pro: a rewrite of the flagged line, graded as a full or partial fix. */
export async function suggestFix(ctx: RulesContext, input: CheckInput, f: ContentFlag): Promise<FlagFix> {
  const prompt = `${caseExcerpt(input)}${flagBlock(input, f)}

Rewrite the flagged ${f.target.toLowerCase()} so it keeps the student's purpose but avoids the objection. Keep their voice, and keep any answer faithful to the case materials.
Grade your own fix honestly:
- FULL_FIX: a competent judge would overrule this objection to the rewrite.
- PARTIAL_FIX: lowers the risk, but the student should be ready to argue it (say exactly what argument to have ready).
If the problem can't be fully cured (for example, the testimony itself is inadmissible), say so and give the best partial fix.
Return JSON: {"rewrite":"...","grade":"FULL_FIX"|"PARTIAL_FIX","note":"1-2 sentences: why it works, or what to be ready to argue"}`;
  return callJSON({ system: systemFor(ctx), prompt, maxTokens: 700 }, v => {
    const o = obj(v);
    const rewrite = str(o.rewrite);
    if (!rewrite) throw new Error('No fix returned');
    return { rewrite, grade: o.grade === 'FULL_FIX' ? 'FULL_FIX' : 'PARTIAL_FIX', note: str(o.note) };
  });
}

/** Pro: discuss a flag, or test a revision. */
export async function discussFlag(ctx: RulesContext, input: CheckInput, f: ContentFlag, thread: ThreadMsg[], message: string): Promise<ThreadMsg> {
  const prompt = `${caseExcerpt(input)}${flagBlock(input, f)}

CONVERSATION SO FAR:
${thread.slice(-10).map(m => `${m.role === 'student' ? 'Student' : 'Coach'}: ${m.text}`).join('\n') || '(none)'}

Student: ${message}

Reply as the coach in under 150 words, plain language, citing rules where useful.
If the student proposes revised wording, evaluate it and set verdict: FIXED (a judge would overrule the objection now), PARTIAL (better, but be ready to argue: say what), NOT_FIXED (same problem; say why), or NEW_ISSUE (fixes this but creates a different problem; name it). Otherwise verdict is null.
Return JSON: {"reply":"...","verdict":null|"FIXED"|"PARTIAL"|"NOT_FIXED"|"NEW_ISSUE"}`;
  return callJSON({ system: systemFor(ctx), prompt, maxTokens: 600 }, v => {
    const o = obj(v);
    const verdict = ['FIXED', 'PARTIAL', 'NOT_FIXED', 'NEW_ISSUE'].includes(String(o.verdict)) ? o.verdict as ThreadMsg['verdict'] : null;
    return { role: 'coach', text: str(o.reply, 'Sorry, I could not answer that.'), verdict };
  });
}

/* ------------------------------------------------------------------ */
/* Local history, so a check is never lost                             */
/* ------------------------------------------------------------------ */

export interface SavedCheck {
  id: string;
  createdAt: number;
  input: Omit<CheckInput, 'caseText'> & { caseText?: string };
  result: CheckResult;
  fixes: Record<string, FlagFix>;
  threads: Record<string, ThreadMsg[]>;
}

const KEY = 'oracle.contentChecks';

export function loadChecks(): SavedCheck[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

export function saveCheck(c: SavedCheck) {
  // Keep the narrowed case text (enough for fixes and follow-ups), never the full packet, to stay under storage limits.
  const all = [c, ...loadChecks().filter(x => x.id !== c.id)].slice(0, 10).map(x => ({ ...x, input: { ...x.input, caseText: undefined } }));
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {
    try { localStorage.setItem(KEY, JSON.stringify(all.map((x, i) => (i < 2 ? x : { ...x, input: { ...x.input, caseFocus: undefined } })))); } catch { /* full */ }
  }
}
