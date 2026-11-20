import { useEffect, useState } from 'react';
import { useBattleContext } from '../context/BattleContext';
import { CourtroomDisplay } from './courtroom/CourtroomDisplay';
import { CaseFilePanel } from './courtroom/CaseFilePanel';
import { SessionReport } from './courtroom/SessionReport';
import { wakeWordSupported } from '../services/voice';
import { getRuleset } from '../services/rules';

interface BattleArenaProps {
  onExit: () => void;
  canUseVoice: boolean;
  onUpgrade: () => void;
}

function MicMeter({ level }: { level: number }) {
  return (
    <div className="flex items-end gap-1 h-8">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="w-2 rounded bg-red-500 transition-all"
          style={{ height: `${Math.max(10, Math.min(100, level * 100 * (0.6 + ((i * 7) % 5) / 6)))}%`, opacity: level > i / 14 ? 1 : 0.25 }} />
      ))}
    </div>
  );
}

export function BattleArena({ onExit, canUseVoice, onUpgrade }: BattleArenaProps) {
  const b = useBattleContext();
  const [draft, setDraft] = useState('');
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
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, b]);

  if (!session) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white text-xl">Loading…</div>;
  }

  if (phase === 'ENDED') {
    return <SessionReport session={session} onExit={() => { b.exit(); onExit(); }} />;
  }

  const rulesetName = session.ruleset === 'CUSTOM' ? (session.customRules?.name || 'Your rules') : getRuleset(session.ruleset).name;
  const scored = session.objections;
  const avg = scored.length ? (scored.reduce((s, o) => s + o.grade.total, 0) / scored.length).toFixed(1) : '—';
  const witnessName = session.caseFile?.witness.name;

  const spinner = (text: string) => (
    <div className="text-center py-8">
      <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-4 border-navy-700 mb-3" />
      <p className="text-gray-700">{text}</p>
    </div>
  );

  const speechBox = (label: string, onSubmit: (t: string) => void, secondary?: { label: string; onClick: () => void }) => (
    <div className="space-y-3">
      {b.voice && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center justify-between">
          {b.listening ? (
            <>
              <div><p className="text-sm font-bold text-red-700">🎙 Listening — speak to the Court</p><MicMeter level={b.level} /></div>
              <button onClick={b.doneSpeaking} className="bg-red-600 text-white text-sm font-bold px-3 py-2 rounded">Done</button>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-700">{b.status || 'Mic is off.'}</p>
              <button onClick={b.retryMic} className="bg-red-600 text-white text-sm font-bold px-3 py-2 rounded">🎙 Speak</button>
            </>
          )}
        </div>
      )}
      <form onSubmit={e => { e.preventDefault(); if (draft.trim()) onSubmit(draft.trim()); }} className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">{label}</label>
        <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={4} autoFocus={!b.voice}
          placeholder={b.voice ? 'Or type here…' : 'e.g. Objection, Your Honor — hearsay. The witness is repeating what the neighbor told her to prove the car was speeding. Rule 802.'}
          className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500" />
        <button type="submit" disabled={!draft.trim()} className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white font-bold py-3 rounded-lg">Submit</button>
        {secondary && (
          <button type="button" onClick={secondary.onClick} className="w-full text-sm text-gray-600 hover:text-gray-900 underline">{secondary.label}</button>
        )}
      </form>
    </div>
  );

  const control = () => {
    if (b.error) {
      return (
        <div className="space-y-3">
          <p className="text-red-700 font-semibold">Something went wrong</p>
          <p className="text-sm text-gray-700">{b.error}</p>
          <button onClick={b.retry} className="w-full bg-navy-700 text-white font-bold py-3 rounded-lg">Try again</button>
        </div>
      );
    }
    switch (phase) {
      case 'PREPARING':
      case 'COUNSEL':
      case 'RULING':
        return spinner(b.status || 'Working…');
      case 'QUESTION':
      case 'ANSWER':
        if (b.busy) return spinner(b.status);
        return (
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wide text-gray-500 font-bold">
              {phase === 'QUESTION' ? 'Question pending' : `${witnessName || 'Witness'} answered`}
            </p>
            <button onClick={() => b.object()}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-black text-3xl py-8 rounded-xl shadow-lg tracking-wide transition-transform active:scale-95">
              OBJECTION!
            </button>
            <p className="text-xs text-center text-gray-500">
              {b.voice && wakeWordSupported() ? 'Say “Objection!” or press Space' : 'Press Space to object'}
            </p>
            <button onClick={b.noObjection} className="w-full bg-navy-700 hover:bg-navy-800 text-white font-bold py-3 rounded-lg">
              No objection → <span className="text-xs opacity-70">(N)</span>
            </button>
          </div>
        );
      case 'OBJECTING':
        return (
          <div className="space-y-2">
            <p className="font-bold text-red-700">Objecting to the {b.objTarget === 'QUESTION' ? 'question' : 'answer'}</p>
            {speechBox('State your objection and grounds', b.submitObjection)}
          </div>
        );
      case 'REBUTTAL':
        return (
          <div className="space-y-3">
            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3 rounded text-sm italic">“{b.counsel?.speech}”</div>
            {speechBox('Respond to counsel', t => b.submitRebuttal(t), { label: 'Submit to the Court without responding', onClick: () => b.submitRebuttal(undefined) })}
          </div>
        );
      case 'RULED': {
        const g = b.grade;
        if (!g) return spinner(b.status || 'Working…');
        const sustained = g.ruling === 'SUSTAINED';
        return (
          <div className="space-y-4">
            <div className={`rounded-lg p-4 border-l-4 ${sustained ? 'bg-green-50 border-green-600' : 'bg-orange-50 border-orange-600'}`}>
              <div className="flex items-baseline justify-between">
                <span className={`text-2xl font-black ${sustained ? 'text-green-700' : 'text-orange-700'}`}>{g.ruling}</span>
                <span className="text-2xl font-black text-navy-900">{g.total}<span className="text-sm text-gray-500">/10</span></span>
              </div>
              <p className="text-sm text-gray-800 mt-1 italic">“{g.spokenRuling}”</p>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              {[['Ground', g.scores.identification, 4], ['Rule', g.scores.citation, 2], ['Argument', g.scores.argument, 2], ['Rebuttal', g.scores.rebuttal, 2]].map(([l, v, m]) => (
                <div key={l as string} className="bg-gray-50 rounded p-2">
                  <div className="font-bold text-navy-900">{v === null ? '—' : `${v}/${m}`}</div>
                  <div className="text-gray-500">{l}</div>
                </div>
              ))}
            </div>
            <div className="text-sm space-y-2">
              <p className="text-gray-800">{g.feedback}</p>
              <p className="bg-navy-50 rounded p-2 text-navy-900"><span className="font-bold">Model objection:</span> {g.modelObjection}</p>
            </div>
            <button onClick={b.continueAfterRuling} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg">
              Continue → <span className="text-xs opacity-70">(Space)</span>
            </button>
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-6 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg px-6 py-4 mb-6 flex flex-wrap gap-4 items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-navy-900 font-serif">{session.caseFile?.caption || 'Objection Oracle'}</h1>
            <p className="text-sm text-gray-600">
              {session.caseFile ? `${session.caseFile.examinationType === 'DIRECT' ? 'Direct' : 'Cross'} of ${witnessName}` : session.mode === 'SCRIPTED' ? 'Scripted examination' : ''}
              <span className="mx-2">•</span>{rulesetName}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => (canUseVoice ? b.setVoice(!b.voice) : onUpgrade())}
              className={`px-4 py-2 rounded-lg font-bold text-sm border-2 ${b.voice ? 'bg-red-600 border-red-600 text-white' : 'border-gray-300 text-gray-700 hover:border-gray-500'}`}
              title={canUseVoice ? 'Toggle voice mode' : 'Voice mode is a Pro feature'}
            >
              {b.voice ? '🔊 Voice on' : '🔇 Voice off'}{!canUseVoice && ' · Pro'}
            </button>
            <button onClick={b.endSession} className="px-4 py-2 rounded-lg font-bold text-sm bg-navy-700 text-white">End & review</button>
            <button onClick={() => { b.exit(); onExit(); }} className="px-4 py-2 rounded-lg font-bold text-sm text-red-700 hover:bg-red-50">Exit</button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:h-[calc(100vh-150px)]">
          <div className="flex-1 min-w-0 h-[60vh] lg:h-auto">
            <CourtroomDisplay transcript={session.transcript} isLoading={b.busy} />
          </div>
          <div className="lg:w-96 flex flex-col gap-4 lg:overflow-y-auto">
            <div className="bg-white rounded-xl shadow-lg p-5">{control()}</div>

            <div className="bg-white rounded-xl shadow-lg p-5 text-sm">
              <div className="grid grid-cols-3 text-center">
                <div><div className="text-xl font-black text-navy-900">{scored.length}</div><div className="text-gray-500 text-xs">Objections</div></div>
                <div><div className="text-xl font-black text-navy-900">{avg}</div><div className="text-gray-500 text-xs">Avg score</div></div>
                <div><div className="text-xl font-black text-orange-600">{session.missed.length}</div><div className="text-gray-500 text-xs">Missed</div></div>
              </div>
              {session.plan && (
                <p className="text-xs text-gray-500 mt-3 text-center">
                  Beat {Math.min((b.current?.beatId ?? 1), session.plan.beats.length)} of {session.plan.beats.length}
                </p>
              )}
              {session.missed.length > 0 && (
                <div className="mt-3 border-t pt-3 space-y-2">
                  <p className="font-bold text-orange-700 text-xs uppercase">Missed opportunities</p>
                  {session.missed.slice(-3).reverse().map((m, i) => (
                    <div key={i} className="text-xs text-gray-700">
                      <span className="font-semibold">{m.issue.objectionName}</span> (Rule {m.issue.rule}) — {m.issue.explanation}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {session.caseFile && <CaseFilePanel caseFile={session.caseFile} />}
          </div>
        </div>
      </div>
    </div>
  );
}
