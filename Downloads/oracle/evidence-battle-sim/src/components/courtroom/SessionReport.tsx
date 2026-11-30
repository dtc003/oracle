import { BattleSessionV2 } from '../../types';
import { Wordmark } from '../ui';

export function SessionReport({ session, onExit }: { session: BattleSessionV2; onExit: () => void }) {
  const objs = session.objections;
  const avg = objs.length ? objs.reduce((s, o) => s + o.grade.total, 0) / objs.length : 0;
  const good = objs.filter(o => o.grade.shouldHaveObjected && o.grade.scores.identification >= 3).length;
  const weak = objs.filter(o => o.grade.shouldHaveObjected && o.grade.scores.identification < 3).length;
  const unnecessary = objs.filter(o => !o.grade.shouldHaveObjected).length;
  const opportunities = good + weak + session.missed.length;
  const catchRate = opportunities ? Math.round((good / opportunities) * 100) : 0;

  const byType = new Map<string, { caught: number; missed: number }>();
  objs.filter(o => o.grade.shouldHaveObjected).forEach(o => {
    const k = o.grade.bestObjection || 'Other';
    const v = byType.get(k) || { caught: 0, missed: 0 };
    if (o.grade.scores.identification >= 3) v.caught++; else v.missed++;
    byType.set(k, v);
  });
  session.missed.forEach(m => {
    const v = byType.get(m.issue.objectionName) || { caught: 0, missed: 0 };
    v.missed++;
    byType.set(m.issue.objectionName, v);
  });

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
          <Wordmark onClick={onExit} />
          <button onClick={onExit} className="btn-primary">New session</button>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-12">
        <p className="eyebrow mb-3">Session review</p>
        <h1 className="text-4xl">{session.caseFile?.caption || 'Scripted examination'}</h1>
        {session.caseFile && <p className="mt-2 text-ink-muted">{session.caseFile.examinationType === 'DIRECT' ? 'Direct' : 'Cross'} examination of {session.caseFile.witness.name}, {session.caseFile.witness.role}</p>}

        <div className="mt-10 grid grid-cols-2 border-y border-line md:grid-cols-4">
          {[
            ['Catch rate', opportunities ? `${catchRate}%` : '—'],
            ['Average score', objs.length ? avg.toFixed(1) : '—'],
            ['Let in', String(session.missed.length)],
            ['Unnecessary', String(unnecessary)],
          ].map(([l, v], i) => (
            <div key={l} className={`py-6 ${i ? 'md:border-l md:border-line md:pl-6' : ''}`}>
              <div className="font-serif text-4xl">{v}</div>
              <div className="mt-1 text-xs uppercase tracking-eyebrow text-ink-muted">{l}</div>
            </div>
          ))}
        </div>

        {byType.size > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-2xl">By objection</h2>
            <div className="divide-y divide-line border-y border-line">
              {[...byType.entries()].sort((a, b) => b[1].missed - a[1].missed).map(([k, v]) => (
                <div key={k} className="flex items-center gap-6 py-3 text-sm">
                  <span className="w-56 font-medium">{k}</span>
                  <div className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                    <div className="bg-verdict-sustained" style={{ width: `${(v.caught / (v.caught + v.missed)) * 100}%` }} />
                  </div>
                  <span className="w-32 text-right text-ink-muted">{v.caught} caught · {v.missed} missed</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink-muted">The objections you miss most get planted more often in your next sessions.</p>
          </section>
        )}

        {objs.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-2xl">Your objections</h2>
            <div className="space-y-4">
              {objs.map(o => (
                <article key={o.id} className="card p-6">
                  <div className="mb-3 flex items-start justify-between gap-6">
                    <p className="text-sm text-ink-muted"><span className="eyebrow mr-2">{o.target === 'QUESTION' ? 'Q' : 'A'}</span>{o.targetText}</p>
                    <p className={`shrink-0 font-serif text-lg ${o.grade.ruling === 'SUSTAINED' ? 'text-verdict-sustained' : 'text-verdict-overruled'}`}>
                      {o.grade.ruling === 'SUSTAINED' ? 'Sustained' : 'Overruled'} · {o.grade.total}
                    </p>
                  </div>
                  <p className="text-[15px]"><span className="text-ink-muted">You: </span>{o.objectionText}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{o.grade.feedback}</p>
                  <p className="mt-3 border-l border-line-strong pl-4 font-serif text-[16px] text-ink">{o.grade.modelObjection}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {session.missed.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-2xl">What you let in</h2>
            <div className="divide-y divide-line border-y border-line">
              {session.missed.map((m, i) => (
                <div key={i} className="py-5">
                  <p className="text-sm text-ink-muted"><span className="eyebrow mr-2">{m.target === 'QUESTION' ? 'Q' : 'A'}</span>{m.text}</p>
                  <p className="mt-2 text-[15px]"><span className="font-medium">{m.issue.objectionName}</span> <span className="text-ink-muted">· Rule {m.issue.rule}.</span> {m.issue.explanation}</p>
                  {m.issue.colorableResponse && m.issue.colorableResponse.toLowerCase() !== 'none' && (
                    <p className="mt-1 text-sm text-ink-muted">Expect counsel to respond: {m.issue.colorableResponse}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {objs.length === 0 && session.missed.length === 0 && (
          <p className="mt-12 text-ink-muted">No objections made and nothing missed yet. End a session after a few exchanges to see your review.</p>
        )}
      </main>
    </div>
  );
}
