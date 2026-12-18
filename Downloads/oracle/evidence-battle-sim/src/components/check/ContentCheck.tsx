import { useEffect, useMemo, useRef, useState } from 'react';
import { CaseLaw, CustomRules, RulesetType, User } from '../../types';
import {
  CONTENT_KINDS, CONTENT_LIMIT, CheckInput, ContentFlag, ContentKind, CreditStatus, FlagFix, SavedCheck, ThreadMsg,
  contentLines, creditStatus, discussFlag, loadChecks, runContentCheck, saveCheck, suggestFix,
} from '../../services/contentCheck';
import { RulesContext } from '../../services/ai';
import { extractPdfText } from '../../services/pdfText';
import { listSavedCases, getSavedCase, SavedCaseMeta } from '../../services/caseStore';
import { BackLink, Option, Page, Section, Spinner } from '../ui';

const RAISED = ['', 'Rare', 'Unlikely', 'Possible', 'Likely', 'Almost certain'];
const SUSTAINED = ['', 'Very unlikely', 'Unlikely', 'Toss-up', 'Likely', 'Almost certain'];

function Meter({ label, value, words }: { label: string; value: number; words: string[] }) {
  return (
    <div>
      <p className="eyebrow mb-1">{label}</p>
      <div className="flex items-center gap-2">
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map(i => <span key={i} className={`h-2 w-4 rounded-sm ${i <= value ? (value >= 4 ? 'bg-oxblood' : 'bg-ink') : 'bg-line'}`} />)}
        </div>
        <span className="text-sm text-ink-soft">{words[value]}</span>
      </div>
    </div>
  );
}

async function readUpload(f: File, onProgress: (s: string) => void): Promise<string> {
  const name = f.name.toLowerCase();
  if (name.endsWith('.docx')) {
    onProgress('Reading Word document…');
    const mammoth = (await import('mammoth/mammoth.browser')).default;
    return (await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value;
  }
  if (name.endsWith('.doc')) throw new Error('Older .doc files can\'t be read. Save it as .docx or PDF and try again.');
  if (f.type === 'application/pdf' || name.endsWith('.pdf')) {
    onProgress('Reading PDF…');
    return (await extractPdfText(f, (p, n) => onProgress(`Reading page ${p} of ${n}…`))).text;
  }
  return f.text();
}

const VERDICT_LABEL: Record<string, { text: string; cls: string }> = {
  FIXED: { text: 'Fixed', cls: 'bg-verdict-sustained-tint text-verdict-sustained' },
  PARTIAL: { text: 'Better, be ready to argue', cls: 'bg-verdict-overruled-tint text-verdict-overruled' },
  NOT_FIXED: { text: 'Not fixed yet', cls: 'bg-oxblood-tint text-oxblood' },
  NEW_ISSUE: { text: 'New problem', cls: 'bg-oxblood-tint text-oxblood' },
};

function FlagCard({ f, pro, onUpgrade, fix, onFix, thread, onSend, active, setRef }: {
  f: ContentFlag; pro: boolean; onUpgrade: () => void;
  fix?: FlagFix; onFix: () => Promise<void>;
  thread: ThreadMsg[]; onSend: (msg: string) => Promise<void>;
  active: boolean; setRef: (el: HTMLDivElement | null) => void;
}) {
  const [fixBusy, setFixBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState('');
  const [open, setOpen] = useState(thread.length > 0);

  const send = async () => {
    if (!msg.trim()) return;
    setSending(true); setErr('');
    try { await onSend(msg.trim()); setMsg(''); } catch (e) { setErr(e instanceof Error ? e.message : 'Could not send.'); }
    setSending(false);
  };

  return (
    <div ref={setRef} className={`card scroll-mt-24 p-5 transition-shadow ${active ? 'ring-2 ring-ink' : ''}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="font-serif text-xl">{f.objection}</span>
        {f.rule && <span className="text-sm text-ink-muted">Rule {f.rule}</span>}
        <span className={`ml-auto rounded-sm px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${f.kind === 'CREATIVE' ? 'bg-verdict-overruled-tint text-verdict-overruled' : 'border border-line-strong text-ink-muted'}`}>
          {f.kind === 'CREATIVE' ? 'CREATIVE' : 'LIKELY'}
        </span>
      </div>
      <p className="mb-3 border-l-2 border-line-strong pl-3 font-serif text-[16px] italic leading-snug text-ink-soft">
        <span className="mr-2 not-italic text-xs text-ink-faint">Line {f.line} · {f.target.toLowerCase()}</span>“{f.quote}”
      </p>
      <div className="mb-4 grid grid-cols-2 gap-4">
        <Meter label="Will they raise it?" value={f.raised} words={RAISED} />
        <Meter label="Will it be sustained?" value={f.sustained} words={SUSTAINED} />
      </div>
      <p className="text-[15px] leading-relaxed text-ink-soft">{f.why}</p>
      {f.responses.length > 0 && (
        <div className="mt-4">
          <p className="eyebrow mb-2">If it's raised, respond</p>
          <ul className="space-y-1.5">
            {f.responses.map((r, i) => <li key={i} className="rounded-md bg-paper px-3 py-2 text-[15px] leading-snug">{r}</li>)}
          </ul>
        </div>
      )}

      <div className="mt-5 border-t border-line pt-4">
        {!pro ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">Suggested fixes and back-and-forth with the coach are part of Pro.</p>
            <button onClick={onUpgrade} className="btn-secondary">See Pro</button>
          </div>
        ) : (
          <>
            {!fix ? (
              <div className="flex flex-wrap gap-2">
                <button disabled={fixBusy} onClick={async () => { setFixBusy(true); setErr(''); try { await onFix(); } catch (e) { setErr(e instanceof Error ? e.message : 'Could not suggest a fix.'); } setFixBusy(false); }} className="btn-secondary">
                  {fixBusy ? <><Spinner /> Writing a fix</> : 'Suggest a fix'}
                </button>
                {!open && <button onClick={() => setOpen(true)} className="btn-ghost">Ask about it or test a change</button>}
              </div>
            ) : (
              <div className="mb-3">
                <div className="mb-2 flex items-center gap-2">
                  <p className="eyebrow">Suggested fix</p>
                  <span className={`rounded-sm px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${fix.grade === 'FULL_FIX' ? 'bg-verdict-sustained-tint text-verdict-sustained' : 'bg-verdict-overruled-tint text-verdict-overruled'}`}>
                    {fix.grade === 'FULL_FIX' ? 'FULL FIX' : 'PARTIAL FIX · BE READY TO ARGUE'}
                  </span>
                </div>
                <p className="rounded-md border-l-2 border-ink bg-paper px-4 py-2.5 font-serif text-[16px] leading-snug">{fix.rewrite}</p>
                {fix.note && <p className="mt-2 text-sm text-ink-muted">{fix.note}</p>}
                {!open && <button onClick={() => setOpen(true)} className="btn-ghost mt-2 px-0">Ask about it or test a change</button>}
              </div>
            )}
            {open && (
              <div className="mt-3">
                {thread.length > 0 && (
                  <div className="mb-3 space-y-3">
                    {thread.map((m, i) => (
                      <div key={i} className={m.role === 'student' ? 'text-right' : ''}>
                        <div className={`inline-block max-w-[92%] whitespace-pre-wrap rounded-lg px-3.5 py-2 text-left text-[15px] leading-relaxed ${m.role === 'student' ? 'bg-ink text-paper' : 'bg-paper text-ink-soft'}`}>
                          {m.verdict && <span className={`mb-1 mr-2 inline-block rounded-sm px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${VERDICT_LABEL[m.verdict].cls}`}>{VERDICT_LABEL[m.verdict].text.toUpperCase()}</span>}
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <form onSubmit={e => { e.preventDefault(); send(); }} className="space-y-2">
                  <textarea className="input min-h-[70px]" value={msg} onChange={e => setMsg(e.target.value)}
                    placeholder={'Ask why, or paste your revised line: "What if I ask: Where were you standing when…"'} />
                  <button disabled={sending || !msg.trim()} className="btn-primary">{sending ? <Spinner /> : 'Send'}</button>
                </form>
              </div>
            )}
          </>
        )}
        {err && <p className="mt-2 text-sm text-oxblood">{err}</p>}
      </div>
    </div>
  );
}

export function Results({ check, pro, ctx, onUpgrade, onNew, onChange, onRecheck }: {
  check: SavedCheck; pro: boolean; ctx: RulesContext; onUpgrade: () => void; onNew: () => void; onChange: (c: SavedCheck) => void;
  onRecheck?: () => void;
}) {
  const [filter, setFilter] = useState<'ALL' | 'LIKELY' | 'CREATIVE'>('ALL');
  const [active, setActive] = useState<string | null>(null);
  const refs = useRef(new Map<string, HTMLDivElement>());
  const input: CheckInput = { ...check.input, caseText: check.input.caseText ?? '' };
  const lines = useMemo(() => contentLines(check.input.content), [check.input.content]);
  const flags = useMemo(() => [...check.result.flags]
    .filter(f => filter === 'ALL' || f.kind === filter)
    .sort((a, b) => (b.raised * b.sustained) - (a.raised * a.sustained)), [check.result.flags, filter]);
  const byLine = useMemo(() => {
    const m = new Map<number, ContentFlag[]>();
    check.result.flags.forEach(f => m.set(f.line, [...(m.get(f.line) ?? []), f]));
    return m;
  }, [check.result.flags]);

  const jump = (id: string) => { setActive(id); refs.current.get(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const high = check.result.flags.filter(f => f.raised >= 4 && f.sustained >= 4).length;
  const kindLabel = CONTENT_KINDS.find(k => k.id === check.input.kind)?.label;

  return (
    <>
      <p className="eyebrow mb-3">Content check · {kindLabel}{check.input.witness ? ` · ${check.input.witness}` : ''}</p>
      <h1 className="mb-4 text-4xl">{check.result.flags.length} possible objection{check.result.flags.length === 1 ? '' : 's'}</h1>
      <p className="mb-2 max-w-3xl text-[15px] leading-relaxed text-ink-soft">{check.result.summary}</p>
      {high > 0 && <p className="mb-2 text-sm text-oxblood">{high} {high === 1 ? 'is' : 'are'} both likely to be raised and likely to be sustained. Start there.</p>}
      {check.result.strengths.length > 0 && (
        <p className="mb-6 text-sm text-ink-muted"><span className="font-medium text-ink">Working well:</span> {check.result.strengths.join(' ')}</p>
      )}
      {check.input.caseName === '' && (
        <p className="mb-6 text-sm text-ink-muted">No case file was attached, so unfair extrapolation and foundation weren't checked against the record.</p>
      )}

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {(['ALL', 'LIKELY', 'CREATIVE'] as const).map(k => (
          <button key={k} onClick={() => setFilter(k)}
            className={`rounded-full border px-3 py-1.5 text-sm ${filter === k ? 'border-ink bg-ink text-paper' : 'border-line-strong text-ink-soft hover:border-ink'}`}>
            {k === 'ALL' ? 'All' : k === 'LIKELY' ? 'Likely' : 'Creative'} <span className="opacity-60">{k === 'ALL' ? check.result.flags.length : check.result.flags.filter(f => f.kind === k).length}</span>
          </button>
        ))}
        <span className="ml-1 text-xs text-ink-muted">Sorted by risk</span>
        {onRecheck && <button onClick={onRecheck} className="btn-ghost ml-auto">Edit and re-check</button>}
        <button onClick={onNew} className={`btn-secondary ${onRecheck ? '' : 'ml-auto'}`}>New check</button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="card lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-auto">
          <p className="eyebrow border-b border-line px-5 py-3">Your content</p>
          <div className="py-2 font-serif text-[15px] leading-relaxed">
            {lines.map((l, i) => {
              const fl = byLine.get(i + 1);
              if (!l.trim()) return <div key={i} className="h-3" />;
              return (
                <div key={i} onClick={() => fl && jump(fl[0].id)}
                  className={`grid grid-cols-[40px_minmax(0,1fr)] gap-2 px-3 py-0.5 ${fl ? 'cursor-pointer bg-oxblood-tint/70 hover:bg-oxblood-tint' : ''} ${fl?.some(f => f.id === active) ? 'ring-1 ring-inset ring-oxblood' : ''}`}>
                  <span className="select-none pt-[2px] text-right font-sans text-[11px] text-ink-faint">{i + 1}</span>
                  <span className="whitespace-pre-wrap text-ink-soft">
                    {l}
                    {fl && <span className="ml-2 whitespace-nowrap font-sans text-[11px] font-medium text-oxblood">{fl.map(f => f.objection).join(' · ')}</span>}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="space-y-4">
          {flags.map(f => (
            <FlagCard key={f.id} f={f} pro={pro} onUpgrade={onUpgrade} active={active === f.id}
              setRef={el => { if (el) refs.current.set(f.id, el); else refs.current.delete(f.id); }}
              fix={check.fixes[f.id]}
              onFix={async () => { const fix = await suggestFix(ctx, input, f); onChange({ ...check, fixes: { ...check.fixes, [f.id]: fix } }); }}
              thread={check.threads[f.id] ?? []}
              onSend={async msg => {
                const prev = check.threads[f.id] ?? [];
                const withMsg = [...prev, { role: 'student' as const, text: msg }];
                onChange({ ...check, threads: { ...check.threads, [f.id]: withMsg } });
                const reply = await discussFlag(ctx, input, f, prev, msg);
                onChange({ ...check, threads: { ...check.threads, [f.id]: [...withMsg, reply] } });
              }}
            />
          ))}
          {flags.length === 0 && <p className="text-ink-muted">Nothing in this filter.</p>}
        </div>
      </div>
    </>
  );
}

export function ContentCheck({ user, ruleset, customRules, caseLaw, onUpgrade, onLogin, onBack }: {
  user: User | null; ruleset: RulesetType; customRules?: CustomRules; caseLaw?: CaseLaw;
  onUpgrade: () => void; onLogin: () => void; onBack: () => void;
}) {
  const ctx: RulesContext = { ruleset, examType: 'DIRECT', customRules, caseLaw };
  const [credits, setCredits] = useState<CreditStatus | null>(null);
  const [creditErr, setCreditErr] = useState('');
  const [kind, setKind] = useState<ContentKind>('DIRECT');
  const [side, setSide] = useState('');
  const [witness, setWitness] = useState('');
  const [content, setContent] = useState('');
  const [caseName, setCaseName] = useState('');
  const [caseText, setCaseText] = useState('');
  const [reading, setReading] = useState('');
  const [uploadErr, setUploadErr] = useState('');
  const [saved, setSaved] = useState<SavedCaseMeta[]>([]);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [current, setCurrent] = useState<SavedCheck | null>(null);
  const [history, setHistory] = useState<SavedCheck[]>(loadChecks);

  const pro = !!user && user.subscription.tier !== 'FREE';

  useEffect(() => {
    if (!user) return;
    creditStatus().then(setCredits).catch(e => setCreditErr(e instanceof Error ? e.message : 'Could not load your checks.'));
    if (pro) listSavedCases().then(setSaved).catch(() => {});
  }, [user, pro]);

  const upload = (target: 'case' | 'content') => async (f: File) => {
    setUploadErr('');
    try {
      const text = await readUpload(f, setReading);
      if (text.trim().length < 50) throw new Error('We couldn\'t find text in that file. If it\'s a scanned PDF, try a text-based version.');
      if (target === 'case') { setCaseText(text); setCaseName(f.name.replace(/\.[^.]+$/, '')); }
      else setContent(text);
    } catch (e) {
      setUploadErr(e instanceof Error ? e.message : 'Could not read that file.');
    } finally { setReading(''); }
  };

  const pickSaved = async (id: string) => {
    if (!id) return;
    setReading('Loading saved case…');
    try { const c = await getSavedCase(id); setCaseText(c.text); setCaseName(c.name); }
    catch (e) { setUploadErr(e instanceof Error ? e.message : 'Could not load that case.'); }
    finally { setReading(''); }
  };

  const update = (c: SavedCheck) => { setCurrent(c); saveCheck(c); setHistory(loadChecks()); };

  const run = async () => {
    setRunning(true); setError('');
    const input: CheckInput = { kind, side: side.trim(), witness: witness.trim(), content, caseName, caseText };
    try {
      const { result, caseFocus } = await runContentCheck(ctx, input);
      update({ id: crypto.randomUUID(), createdAt: Date.now(), input: { ...input, caseFocus }, result, fixes: {}, threads: {} });
      creditStatus().then(setCredits).catch(() => {});
      window.scrollTo({ top: 0 });
    } catch (e) {
      const code = (e as { code?: string }).code;
      setError(e instanceof Error ? e.message : 'The check failed. Please try again.');
      if (code === 'NO_CREDITS') creditStatus().then(setCredits).catch(() => {});
    } finally { setRunning(false); }
  };

  if (!user) {
    return (
      <Page narrow>
        <BackLink onClick={onBack} />
        <p className="eyebrow mb-3">Check my content</p>
        <h1 className="mb-4 text-4xl">Create a free account to check your content</h1>
        <p className="mb-8 text-ink-muted">Every account gets one free content check: paste a direct, cross, opening, or closing and see every objection you're likely to face, how strong it is, and how to answer it.</p>
        <button onClick={onLogin} className="btn-primary px-6 py-3">Sign in or create an account</button>
      </Page>
    );
  }

  if (current) {
    return (
      <Page>
        <BackLink onClick={() => setCurrent(null)}>Checks</BackLink>
        <Results check={current} pro={pro} ctx={ctx} onUpgrade={onUpgrade} onNew={() => setCurrent(null)} onChange={update}
          onRecheck={() => {
            const i = current.input;
            setKind(i.kind); setSide(i.side); setWitness(i.witness); setContent(i.content);
            // The full packet isn't kept with saved checks; reuse the narrowed version if the packet isn't still loaded.
            if (!caseText) { setCaseName(i.caseName); setCaseText(i.caseFocus ?? ''); }
            setCurrent(null); window.scrollTo({ top: 0 });
          }} />
      </Page>
    );
  }

  const outOfChecks = !!credits && !credits.pro && (credits.remaining ?? 0) <= 0;
  const tooShort = content.trim().length < 80;

  return (
    <Page>
      <BackLink onClick={onBack} />
      <p className="eyebrow mb-3">Check my content</p>
      <h1 className="mb-3 text-4xl">Find the objections before the other side does</h1>
      <p className="mb-2 max-w-2xl text-ink-muted">
        Paste your material. You'll get every likely objection and a few creative ones, how likely each is to be raised and sustained, and strong responses.
      </p>
      <p className="mb-8 text-sm text-ink-muted">
        Rules: {ruleset === 'CUSTOM' ? customRules?.name || 'your uploaded rules' : 'AMTA Midlands Rules of Evidence'}{caseLaw ? ` · Case law: ${caseLaw.name}` : ''}.{' '}
        <button onClick={onBack} className="underline underline-offset-4">Change</button>
      </p>

      <div className={`mb-8 rounded-lg border px-5 py-4 text-sm ${outOfChecks ? 'border-oxblood/30 bg-oxblood-tint' : 'border-line bg-surface'}`}>
        {creditErr ? <span className="text-oxblood">{creditErr}</span>
          : !credits ? <span className="flex items-center gap-2 text-ink-muted"><Spinner /> Checking your account</span>
          : credits.pro ? <span>Pro: unlimited checks, suggested fixes, and follow-up questions on every flag.</span>
          : outOfChecks ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>You've used your free check. Pro includes unlimited checks, suggested fixes, and follow-up questions.</span>
              <button onClick={onUpgrade} className="btn-primary">See Pro</button>
            </div>
          ) : <span>You have <strong>{credits.remaining}</strong> free check{credits.remaining === 1 ? '' : 's'}. It shows every flag with explanations and responses; fixes and follow-up questions are Pro.</span>}
      </div>

      {history.length > 0 && (
        <Section title="Your past checks">
          <div className="divide-y divide-line border-y border-line">
            {history.map(h => (
              <button key={h.id} onClick={() => setCurrent(h)} className="flex w-full items-center justify-between gap-4 px-2 py-3 text-left hover:bg-surface">
                <span>
                  <span className="font-medium">{CONTENT_KINDS.find(k => k.id === h.input.kind)?.label}{h.input.witness ? ` · ${h.input.witness}` : ''}</span>
                  <span className="ml-2 text-sm text-ink-muted">{h.result.flags.length} flags · {new Date(h.createdAt).toLocaleDateString()}</span>
                </span>
                <span className="text-sm text-ink-muted">Open</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      <Section step="01" title="What are you checking?">
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CONTENT_KINDS.map(k => <Option key={k.id} selected={kind === k.id} onClick={() => setKind(k.id)} title={k.label} description={k.hint} />)}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className="label">Your side <span className="font-normal text-ink-muted">(optional)</span></label><input className="input" value={side} onChange={e => setSide(e.target.value)} placeholder="e.g. Prosecution, Defense, Plaintiff" /></div>
          {(kind === 'DIRECT' || kind === 'CROSS' || kind === 'OTHER') && (
            <div><label className="label">Witness <span className="font-normal text-ink-muted">(optional)</span></label><input className="input" value={witness} onChange={e => setWitness(e.target.value)} placeholder="e.g. Officer Dana Reyes" /></div>
          )}
        </div>
      </Section>

      <Section step="02" title="Your content" aside={<span className={`text-sm ${content.length > CONTENT_LIMIT ? 'text-oxblood' : 'text-ink-muted'}`}>{content.length.toLocaleString()} / {CONTENT_LIMIT.toLocaleString()}</span>}>
        <textarea className="input min-h-[320px] font-mono text-[13px] leading-relaxed" value={content} onChange={e => setContent(e.target.value)}
          placeholder={kind === 'OPENING' || kind === 'CLOSING' ? 'Paste your speech…' : 'Paste your questions and answers. Any format works, e.g.\n\nQ: Where were you on the night of March 3rd?\nA: I was working the late shift at the diner.'} />
        <label className="btn-ghost mt-2 cursor-pointer px-0">
          Or upload a file (Word, PDF, or .txt). From Google Docs, use File → Download → .docx
          <input type="file" accept=".pdf,.docx,.txt,.md,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) upload('content')(f); e.target.value = ''; }} />
        </label>
      </Section>

      <Section step="03" title="Case file" aside={<span className="text-sm text-ink-muted">Recommended</span>}>
        <p className="mb-4 max-w-2xl text-sm text-ink-muted">Upload the case packet so we can check foundation and unfair extrapolation against what your witness actually knows. It stays in your browser and is sent only with this check.</p>
        <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="min-w-0">
            {reading ? <p className="flex items-center gap-2 text-sm text-ink-muted"><Spinner /> {reading}</p>
              : caseText ? <><p className="truncate font-medium">{caseName}</p><p className="text-sm text-ink-muted">{caseText.length.toLocaleString()} characters</p></>
              : <p className="text-sm text-ink-muted">No case file attached.</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {pro && saved.length > 0 && (
              <select className="input w-auto" defaultValue="" onChange={e => pickSaved(e.target.value)}>
                <option value="">Use a saved case…</option>
                {saved.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            )}
            {caseText && <button onClick={() => { setCaseText(''); setCaseName(''); }} className="btn-ghost">Remove</button>}
            <label className="btn-secondary cursor-pointer">
              {caseText ? 'Replace' : 'Upload case file'}
              <input type="file" accept=".pdf,.docx,.txt,.md,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) upload('case')(f); e.target.value = ''; }} />
            </label>
          </div>
        </div>
        {uploadErr && <p className="mt-2 text-sm text-oxblood">{uploadErr}</p>}
      </Section>

      <div className="flex flex-wrap items-center justify-end gap-4 border-t border-line pt-8">
        {error && <span className="text-sm text-oxblood">{error}</span>}
        {running && <span className="flex items-center gap-2 text-sm text-ink-muted"><Spinner /> Reading it like opposing counsel would. This takes 30–90 seconds.</span>}
        {outOfChecks
          ? <button onClick={onUpgrade} className="btn-primary px-6 py-3">See Pro</button>
          : <button onClick={run} disabled={running || tooShort || content.length > CONTENT_LIMIT || !credits || !!reading} className="btn-primary px-6 py-3">
              {credits && !credits.pro ? 'Use my free check' : 'Check my content'}
            </button>}
      </div>
    </Page>
  );
}
