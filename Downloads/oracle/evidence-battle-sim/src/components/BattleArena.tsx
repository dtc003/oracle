import { useEffect, useState } from 'react';
import { useBattleContext } from '../context/BattleContext';
import { CourtroomDisplay } from './courtroom/CourtroomDisplay';
import { CaseFilePanel } from './courtroom/CaseFilePanel';
import { SessionReport } from './courtroom/SessionReport';
import { wakeWordSupported } from '../services/voice';
import { getRuleset } from '../services/rules';
import { AMTA_RULES_TEXT, AMTA_RULES_VERSION } from '../content/amtaRules';
import { ARCHETYPES } from '../content/examStructures';
import { Spinner, Wordmark } from './ui';
import { FeedbackWidget } from './FeedbackWidget';

interface BattleArenaProps {
  onExit: () => void;
  canUseVoice: boolean;
  onUpgrade: () => void;
}

function MicMeter({ level }: { level: number }) {
  return (
    <div className="flex h-6 items-end gap-[3px]">
      {Array.from({ length: 14 }).map((_, i) => (
        <div key={i} className="w-[3px] rounded-full bg-oxblood transition-all"
          style={{ height: `${Math.max(15, Math.min(100, level * 100 * (0.55 + ((i * 7) % 5) / 6)))}%`, opacity: level > i / 16 ? 1 : 0.2 }} />
      ))}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: 'warn' }) {
  return (
    <div className="text-right">
      <div className={`font-serif text-xl leading-none ${tone === 'warn' ? 'text-verdict-overruled' : 'text-ink'}`}>{value}</div>
      <div className="mt-1 text-[10px] uppercase tracking-eyebrow text-ink-muted">{label}</div>
    </div>
  );
}

export function BattleArena({ onExit, canUseVoice, onUpgrade }: BattleArenaProps) {
  const b = useBattleContext();
  const [draft, setDraft] = useState('');
  const [showCase, setShowCase] = useState(false);
  const [reference, setReference] = useState<{ title: string; text: string } | null>(null);
  const { session, phase } = b;

  useEffect(() => { setDraft(''); }, [phase]);

  // Keyboard: Space = Objection / Continue, N = No objection
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (phase === 'QUESTION' || phase === 'ANSWER') b.object();
        else if (phase === 'RULED') b.continueAfterRuling();
        else if (b.listening) b.doneSpeaking();
      } else if (e.key.toLowerCase() === 'n' && (phase === 'QUESTION' || phase === 'ANSWER')) {
        b.noObjection();
      } else if (e.key === 'Escape') { setShowCase(false); setReference(null); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, b]);

  if (!session) {
    return <div className="flex min-h-screen items-center justify-center text-ink-muted"><Spinner className="mr-3" /> Loading</div>;
  }

  const leave = () => { b.exit(); onExit(); };

  if (phase === 'ENDED') return <SessionReport session={session} onExit={leave} />;

  const cf = session.caseFile;
  const rulesetName = session.ruleset === 'CUSTOM' ? (session.customRules?.name || 'Uploaded rules') : getRuleset(session.ruleset).name;
  const rulesRef = {
    title: session.ruleset === 'CUSTOM' ? (session.customRules?.name || 'Rules of evidence') : `AMTA Midlands Rules of Evidence (${AMTA_RULES_VERSION})`,
    text: session.ruleset === 'CUSTOM' ? (session.customRules?.text || '') : AMTA_RULES_TEXT,
  };
  const caseLawRef = session.caseLaw ? { title: session.caseLaw.name, text: session.caseLaw.text } : null;

  const openInNewTab = (title: string, text: string) => {
    const esc = (t: string) => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] || c));
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>body{font:16px/1.65 Georgia,'Times New Roman',serif;max-width:760px;margin:0 auto;padding:48px 24px;color:#151513;background:#F5F3EE;white-space:pre-wrap}h1{font-size:22px;margin:0 0 24px;border-bottom:1px solid #CFCAC0;padding-bottom:12px}</style></head><body><h1>${esc(title)}</h1>${esc(text)}</body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  const objs = session.objections;
  const avg = objs.length ? (objs.reduce((s, o) => s + o.grade.total, 0) / objs.length).toFixed(1) : '—';
  const total = session.plan?.exchanges.length ?? session.script?.length ?? 0;
  const planIds = new Set(session.plan?.exchanges.map(e => e.id) ?? []);
  const done = session.plan ? session.exchanges.filter(e => planIds.has(e.id)).length : session.exchanges.length;
  const preparing = !session.plan && session.mode !== 'SCRIPTED' && !b.error;
  const showCaseFirst = !session.plan && session.mode !== 'SCRIPTED' && !!cf;

  /* ---------- control panel ---------- */

  const working = (text: string) => (
    <div className="flex items-center gap-3 py-6 text-sm text-ink-muted"><Spinner /> {text}</div>
  );

  const speechBox = (label: string, onSubmit: (t: string) => void, skip?: { label: string; onClick: () => void }) => (
    <div className="space-y-3">
      {b.voice && (
        <div className="flex items-center justify-between rounded-md border border-line bg-paper px-4 py-3">
          {b.listening ? (
            <>
              <div><p className="mb-1 text-xs font-medium text-oxblood">Listening</p><MicMeter level={b.level} /></div>
              <button onClick={b.doneSpeaking} className="btn-secondary py-1.5">Done</button>
            </>
          ) : (
            <>
              <p className="text-sm text-ink-muted">{b.status || 'Microphone off'}</p>
              <button onClick={b.retryMic} className="btn-secondary py-1.5">Speak</button>
            </>
          )}
        </div>
      )}
      <form onSubmit={e => { e.preventDefault(); if (draft.trim()) onSubmit(draft.trim()); }} className="space-y-3">
        <label className="label">{label}</label>
        <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={4} autoFocus={!b.voice}
          placeholder={b.voice ? 'Or type here' : 'Objection, Your Honor. Hearsay. The witness is repeating what the neighbor said to prove the car was speeding.'}
          className="input resize-none leading-relaxed" />
        <button type="submit" disabled={!draft.trim()} className="btn-accent w-full py-3">Submit to the Court</button>
        {skip && <button type="button" onClick={skip.onClick} className="btn-ghost w-full">{skip.label}</button>}
      </form>
    </div>
  );

  const control = () => {
    if (b.error) {
      return (
        <div className="space-y-4">
          <p className="font-medium text-oxblood">Something went wrong</p>
          <p className="text-sm text-ink-muted">{b.error}</p>
          <button onClick={b.retry} className="btn-primary w-full">Try again</button>
        </div>
      );
    }
    switch (phase) {
      case 'PREPARING':
      case 'COUNSEL':
      case 'RULING':
        return working(b.status || 'Working…');
      case 'QUESTION':
      case 'ANSWER':
        return (
          <div>
            <p className="eyebrow mb-4">{phase === 'QUESTION' ? 'Question pending' : 'Witness has answered'}</p>
            <button onClick={() => b.object()}
              className="w-full rounded-md bg-oxblood py-7 font-serif text-3xl tracking-tight text-white transition hover:bg-oxblood-dark active:scale-[0.99]">
              Objection
            </button>
            <p className="mt-3 text-center text-xs text-ink-muted">
              {b.voice && wakeWordSupported() ? <>Say “Objection” or press <span className="kbd">Space</span></> : <>Press <span className="kbd">Space</span></>}
            </p>
            <button onClick={b.noObjection} className="btn-secondary mt-5 w-full py-3">
              No objection <span className="kbd">N</span>
            </button>
          </div>
        );
      case 'OBJECTING':
        return (
          <div>
            <p className="eyebrow mb-4 text-oxblood">Objecting to the {b.objTarget === 'QUESTION' ? 'question' : 'answer'}</p>
            {speechBox('State your objection and grounds', b.submitObjection)}
          </div>
        );
      case 'REBUTTAL':
        return (
          <div className="space-y-4">
            <div>
              <p className="eyebrow mb-2">Examining counsel</p>
              <p className="font-serif text-[17px] italic leading-relaxed text-ink">“{b.counsel?.speech}”</p>
            </div>
            {speechBox('Your response', t => b.submitRebuttal(t), { label: 'Submit without responding', onClick: () => b.submitRebuttal(undefined) })}
          </div>
        );
      case 'RULED': {
        const g = b.grade;
        if (!g) return working(b.status || 'Working…');
        const sustained = g.ruling === 'SUSTAINED';
        return (
          <div className="space-y-5">
            <div className="flex items-end justify-between border-b border-line pb-4">
              <div>
                <p className="eyebrow mb-1">Ruling</p>
                <p className={`font-serif text-3xl ${sustained ? 'text-verdict-sustained' : 'text-verdict-overruled'}`}>{sustained ? 'Sustained' : 'Overruled'}</p>
              </div>
              <p className="font-serif text-3xl text-ink">{g.total}<span className="text-base text-ink-muted"> / 10</span></p>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              {([['Ground', g.scores.identification, 4], ['Rule', g.scores.citation, 2], ['Argument', g.scores.argument, 2], ['Rebuttal', g.scores.rebuttal, 2]] as const).map(([l, v, m]) => (
                <div key={l} className="rounded-md border border-line py-2">
                  <div className="text-sm font-medium text-ink">{v === null ? '—' : `${v}/${m}`}</div>
                  <div className="text-[10px] uppercase tracking-eyebrow text-ink-muted">{l}</div>
                </div>
              ))}
            </div>
            <p className="text-sm leading-relaxed text-ink-soft">{g.feedback}</p>
            <div className="rounded-md bg-paper px-4 py-3">
              <p className="eyebrow mb-1">Model objection</p>
              <p className="font-serif text-[16px] leading-snug text-ink">{g.modelObjection}</p>
            </div>
            <button onClick={b.continueAfterRuling} className="btn-primary w-full py-3">Continue <span className="kbd border-ink-soft bg-ink-soft text-paper">Space</span></button>
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen flex-col bg-paper">
      {/* Top bar: everything about the session lives here */}
      <header className="shrink-0 border-b border-line bg-surface">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 px-6 py-3">
          <Wordmark onClick={leave} />
          <div className="min-w-0 flex-1 border-l border-line pl-6">
            <p className="truncate font-serif text-lg leading-tight">{cf?.caption || (session.mode === 'SCRIPTED' ? 'Scripted examination' : 'Preparing case…')}</p>
            <p className="truncate text-xs text-ink-muted">
              {cf ? `${cf.examinationType === 'DIRECT' ? 'Direct' : 'Cross'} of ${cf.witness.name} · ${ARCHETYPES[cf.witness.archetype]?.label}` : 'Your script'} · {rulesetName}{session.caseLaw ? ` · Case law: ${session.caseLaw.name}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-6">
            {total > 0 && <Stat label="Exchange" value={`${Math.min(Math.max(done, 1), total)}/${total}`} />}
            <Stat label="Objections" value={objs.length} />
            <Stat label="Avg score" value={avg} />
            <Stat label="Missed" value={session.missed.length} tone={session.missed.length ? 'warn' : undefined} />
          </div>
          <div className="flex items-center gap-2">
            {cf && <button onClick={() => setShowCase(true)} className="btn-secondary py-2">Case file</button>}
            <button onClick={() => setReference(rulesRef)} className="btn-secondary py-2">Rules</button>
            {caseLawRef && <button onClick={() => setReference(caseLawRef)} className="btn-secondary py-2">Case law</button>}
            <button onClick={() => (canUseVoice ? b.setVoice(!b.voice) : onUpgrade())} title={canUseVoice ? 'Toggle voice mode' : 'Voice mode is part of Pro'}
              className={`btn py-2 ${b.voice ? 'bg-ink text-paper' : 'border border-line-strong text-ink hover:border-ink'}`}>
              Voice {b.voice ? 'on' : 'off'}{!canUseVoice && <span className="text-[10px] font-semibold text-ink-muted">PRO</span>}
            </button>
            <button onClick={b.endSession} className="btn-primary py-2">End &amp; review</button>
            <button onClick={leave} className="btn-ghost py-2">Exit</button>
          </div>
        </div>
      </header>

      {/* Working area */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section className="min-h-0 flex-1 border-line lg:border-r">
          {showCaseFirst && cf ? (
            <div className="h-full overflow-y-auto"><div className="mx-auto max-w-2xl px-8 py-10"><CaseFilePanel caseFile={cf} /></div></div>
          ) : (
            <CourtroomDisplay transcript={session.transcript} witnessName={cf?.witness.name} />
          )}
        </section>

        <aside className="flex shrink-0 flex-col overflow-y-auto bg-surface lg:w-[400px]">
          <div className="border-b border-line p-6">
            {preparing ? (
              <div>
                <p className="eyebrow mb-3">Preparing</p>
                <div className="flex items-start gap-3 text-sm text-ink-soft"><Spinner className="mt-0.5 shrink-0" /> <span>{b.status || 'Working…'}</span></div>
                {cf && <p className="mt-4 text-sm text-ink-muted">The examination starts automatically. The case file stays available from the top bar.</p>}
              </div>
            ) : control()}
          </div>
          {session.missed.length > 0 && (
            <div className="p-6">
              <p className="eyebrow mb-3">Let in without objection</p>
              <ul className="space-y-3">
                {session.missed.slice(-4).reverse().map((m, i) => (
                  <li key={i} className="text-sm leading-snug">
                    <span className="font-medium text-ink">{m.issue.objectionName}</span>
                    <span className="text-ink-muted"> · Rule {m.issue.rule}. {m.issue.explanation}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Case file drawer */}
      {showCase && cf && (
        <div className="fixed inset-0 z-30 flex justify-end bg-ink/20" onClick={() => setShowCase(false)}>
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-line bg-surface p-8 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="mb-6 flex justify-end"><button onClick={() => setShowCase(false)} className="btn-ghost">Close <span className="kbd">Esc</span></button></div>
            <CaseFilePanel caseFile={cf} />
          </div>
        </div>
      )}

      {/* Rules / case law reference drawer */}
      {reference && (
        <div className="fixed inset-0 z-30 flex justify-end bg-ink/20" onClick={() => setReference(null)}>
          <div className="flex h-full w-full max-w-xl flex-col border-l border-line bg-surface shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-4 border-b border-line px-8 py-4">
              <h2 className="truncate font-serif text-lg">{reference.title}</h2>
              <div className="flex shrink-0 items-center gap-2">
                <button onClick={() => openInNewTab(reference.title, reference.text)} className="btn-secondary py-1.5 text-sm">Open in new tab</button>
                <button onClick={() => setReference(null)} className="btn-ghost py-1.5 text-sm">Close <span className="kbd">Esc</span></button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-8 py-6">
              <p className="whitespace-pre-wrap font-serif text-[15px] leading-relaxed text-ink">{reference.text || 'Not available for this session.'}</p>
            </div>
          </div>
        </div>
      )}

      <FeedbackWidget />
    </div>
  );
}
