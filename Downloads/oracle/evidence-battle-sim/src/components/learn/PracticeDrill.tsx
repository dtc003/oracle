import { useCallback, useEffect, useRef, useState } from 'react';
import { LearnRuleset, packSubject, useLearnPack } from '../../content/learn';
import { DrillGrade, DrillItem, DrillMode, generateDrill, gradeDrill, gradeLocally } from '../../services/learnAI';
import { BackLink, Page, Spinner } from '../ui';
import { BetaBadge } from './parts';
import { LearnRoute } from './route';

const MODE_INFO: Record<DrillMode, { title: string; role: string }> = {
  OBJECT: { title: 'Object', role: 'You are opposing counsel. Object when you should, and only then.' },
  DEFEND: { title: 'Defend', role: 'You are the examining attorney. Respond to the objection: argue it, rephrase, or concede.' },
  JUDGE: { title: 'Judge', role: 'You are the judge. Hear both sides, then rule and give your reason.' },
};

type Stage = 'QUESTION' | 'ANSWER' | 'RESPOND' | 'GRADED';

export function PracticeDrill({ route, go, onFullBattle }: {
  route: Extract<LearnRoute, { view: 'practice' }>;
  go: (r: LearnRoute) => void;
  onFullBattle: (objectionIds: string[], topicId?: string, ruleset?: LearnRuleset) => void;
}) {
  const pack = useLearnPack();
  const subject = packSubject(pack, route.kind, route.id);
  const mode = route.mode;
  const [items, setItems] = useState<DrillItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stage, setStage] = useState<Stage>('QUESTION');
  const [text, setText] = useState('');
  const [writing, setWriting] = useState(false); // OBJECT mode: the objection box is open
  const [ruling, setRuling] = useState<'SUSTAINED' | 'OVERRULED' | null>(null);
  const [grading, setGrading] = useState(false);
  const [grade, setGrade] = useState<DrillGrade | null>(null);
  const [objectedAt, setObjectedAt] = useState<'QUESTION' | 'ANSWER' | null>(null);
  const [results, setResults] = useState<DrillGrade[]>([]);
  const reqId = useRef(0);

  const item = items[idx];

  const load = useCallback(async () => {
    if (!subject) return;
    const my = ++reqId.current;
    setLoading(true); setError(''); setItems([]); setIdx(0); setResults([]);
    try {
      const got = await generateDrill(subject, mode, 5, pack);
      if (my === reqId.current) setItems(got);
    } catch (e) {
      if (my === reqId.current) setError(e instanceof Error ? e.message : 'Could not write the drill.');
    } finally {
      if (my === reqId.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.kind, route.id, mode, pack]);

  useEffect(() => { load(); }, [load]);

  // Reset per-item state.
  useEffect(() => {
    setText(''); setWriting(false); setRuling(null); setGrade(null); setObjectedAt(null);
    if (!item) return;
    setStage(mode === 'OBJECT' ? 'QUESTION' : 'RESPOND');
  }, [idx, item, mode]);

  if (!subject) return <Page><BackLink onClick={() => go({ view: 'home' })}>All rules</BackLink><p>That lesson wasn't found.</p></Page>;

  const finish = (g: DrillGrade) => { setGrade(g); setStage('GRADED'); setResults(r => [...r, g]); };

  const submitTyped = async () => {
    if (!item || !subject) return;
    setGrading(true);
    try {
      const at = objectedAt ? `[The student objected after the ${objectedAt === 'QUESTION' ? 'question, before the answer' : 'answer'}.] ` : '';
      const g = await gradeDrill(subject, mode, item, { text: mode === 'OBJECT' ? at + text : text, ruling: ruling ?? undefined }, pack);
      finish(g);
    } catch {
      // Fall back to the answer key so the student is never stuck.
      finish(mode === 'JUDGE' && ruling ? gradeLocally(mode, item, { ruling }) : {
        correct: false, score: 0, feedback: `Couldn't reach the coach to grade that. Here's the key: ${item.rulingWhy}`,
        model: mode === 'DEFEND' ? item.response : item.issue ? `Objection, ${item.issue.objection}, Rule ${item.issue.rule}.` : 'No objection.',
      });
    } finally {
      setGrading(false);
    }
  };

  const showAnswer = mode === 'OBJECT' ? stage !== 'QUESTION' : (item?.target === 'ANSWER' || stage === 'GRADED');
  const done = items.length > 0 && idx >= items.length;
  const score = results.reduce((s, r) => s + r.score, 0);
  const max = results.length * 3;

  return (
    <Page narrow>
      <BackLink onClick={() => go({ view: route.kind, id: route.id })}>Back to the lesson</BackLink>
      <p className="eyebrow mb-3">Practice · {subject.title} <BetaBadge /></p>
      <div className="mb-6 flex flex-wrap gap-2">
        {(Object.keys(MODE_INFO) as DrillMode[]).map(m => (
          <button key={m} onClick={() => go({ ...route, mode: m })}
            className={`rounded-full border px-4 py-1.5 text-sm ${m === mode ? 'border-ink bg-ink text-paper' : 'border-line-strong text-ink-soft hover:border-ink'}`}>
            {MODE_INFO[m].title}
          </button>
        ))}
      </div>
      <p className="mb-8 text-ink-muted">{MODE_INFO[mode].role}</p>

      {loading && <div className="card flex items-center gap-3 p-6 text-ink-muted"><Spinner /> Writing five practice moments…</div>}
      {error && (
        <div className="card p-6">
          <p className="mb-4 text-oxblood">{error}</p>
          <button onClick={load} className="btn-primary">Try again</button>
        </div>
      )}

      {item && !done && (
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between text-xs text-ink-muted">
            <span>{idx + 1} of {items.length} · {item.examType === 'CROSS' ? 'Cross' : 'Direct'}</span>
            <span>{results.length ? `${score}/${max}` : ''}</span>
          </div>
          <p className="mb-4 text-sm text-ink-muted">{item.context}</p>
          <div className="space-y-2 font-serif text-[17px] leading-snug">
            {item.prior.map((l, i) => (
              <p key={i} className="text-ink-muted"><span className="mr-2 text-ink-faint">{l.speaker}.</span>{l.text}</p>
            ))}
            <p><span className="mr-2 text-ink-faint">Q.</span>{item.question}</p>
            {showAnswer && item.answer && <p className="text-ink-soft"><span className="mr-2 text-ink-faint">A.</span>{item.answer}</p>}
          </div>

          {/* Opposing counsel and response for Defend / Judge */}
          {mode !== 'OBJECT' && (
            <div className="mt-5 space-y-2 border-t border-line pt-4">
              <p className="text-[15px]"><span className="eyebrow mr-2">Opposing counsel</span>{item.objection}</p>
              {mode === 'JUDGE' && <p className="text-[15px]"><span className="eyebrow mr-2">Examining counsel</span>{item.response}</p>}
            </div>
          )}

          {/* OBJECT mode controls */}
          {mode === 'OBJECT' && stage !== 'GRADED' && (
            <div className="mt-6">
              {!writing ? (
                <div className="flex flex-wrap gap-2">
                  <button className="btn-accent" onClick={() => { setWriting(true); setObjectedAt(stage === 'QUESTION' ? 'QUESTION' : 'ANSWER'); }}>Objection!</button>
                  {stage === 'QUESTION'
                    ? <button className="btn-secondary" onClick={() => setStage('ANSWER')}>Let the witness answer</button>
                    : <button className="btn-secondary" onClick={() => finish(gradeLocally('OBJECT', item, { noObjection: true }))}>No objection</button>}
                </div>
              ) : (
                <div className="space-y-2">
                  <textarea autoFocus className="input min-h-[80px]" value={text} onChange={e => setText(e.target.value)}
                    placeholder="Objection, Your Honor, … (ground, rule, one-sentence reason)" />
                  <div className="flex gap-2">
                    <button disabled={grading || text.trim().length < 3} onClick={submitTyped} className="btn-primary">{grading ? <Spinner /> : 'Submit'}</button>
                    <button onClick={() => { setWriting(false); setText(''); setObjectedAt(null); }} className="btn-ghost">Never mind</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DEFEND controls */}
          {mode === 'DEFEND' && stage !== 'GRADED' && (
            <div className="mt-5 space-y-2">
              <div className="flex flex-wrap gap-2">
                {['I\'ll rephrase, Your Honor.', 'Withdrawn.', 'Your Honor, it\'s not offered for the truth.'].map(c => (
                  <button key={c} onClick={() => setText(c)} className="rounded-full border border-line-strong px-3 py-1 text-xs text-ink-soft hover:border-ink">{c}</button>
                ))}
              </div>
              <textarea className="input min-h-[90px]" value={text} onChange={e => setText(e.target.value)} placeholder="Your Honor, …" />
              <button disabled={grading || text.trim().length < 3} onClick={submitTyped} className="btn-primary">{grading ? <Spinner /> : 'Respond'}</button>
            </div>
          )}

          {/* JUDGE controls */}
          {mode === 'JUDGE' && stage !== 'GRADED' && (
            <div className="mt-5 space-y-3">
              <div className="flex gap-2">
                {(['SUSTAINED', 'OVERRULED'] as const).map(r => (
                  <button key={r} onClick={() => setRuling(r)}
                    className={`btn flex-1 border ${ruling === r ? 'border-ink bg-ink text-paper' : 'border-line-strong bg-surface'}`}>
                    {r === 'SUSTAINED' ? 'Sustained' : 'Overruled'}
                  </button>
                ))}
              </div>
              <textarea className="input min-h-[70px]" value={text} onChange={e => setText(e.target.value)} placeholder="Your reason (optional, but you'll get coaching on it)" />
              <button disabled={!ruling || grading} onClick={() => text.trim() ? submitTyped() : finish(gradeLocally('JUDGE', item, { ruling: ruling! }))} className="btn-primary">
                {grading ? <Spinner /> : 'Rule'}
              </button>
            </div>
          )}

          {/* Result */}
          {stage === 'GRADED' && grade && (
            <div className="mt-6 border-t border-line pt-5">
              {mode === 'DEFEND' && grade.ruling && (
                <p className="mb-2 font-serif text-xl">{grade.spokenRuling || (grade.ruling === 'SUSTAINED' ? 'Sustained.' : 'Overruled.')}</p>
              )}
              <div className="mb-3 flex items-center gap-3">
                <span className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${grade.correct ? 'bg-verdict-sustained-tint text-verdict-sustained' : 'bg-oxblood-tint text-oxblood'}`}>
                  {grade.correct ? 'Good call' : 'Not quite'}
                </span>
                <span className="text-xs text-ink-muted">{grade.score}/3</span>
              </div>
              <p className="text-[15px] leading-relaxed text-ink-soft">{grade.feedback}</p>
              <p className="mt-3 rounded-md border-l-2 border-ink bg-paper px-4 py-2.5 font-serif text-[16px]"><span className="eyebrow mr-2">Model</span>{grade.model}</p>
              <p className="mt-3 text-sm text-ink-muted"><span className="font-medium text-ink">Key:</span> {item.ruling === 'SUSTAINED' ? 'Sustained' : 'Overruled'}. {item.rulingWhy}</p>
              <button onClick={() => setIdx(i => i + 1)} className="btn-primary mt-5">{idx + 1 < items.length ? 'Next' : 'See results'}</button>
            </div>
          )}
        </div>
      )}

      {done && (
        <div className="card p-6">
          <p className="eyebrow mb-2">Round complete</p>
          <p className="mb-1 font-serif text-4xl">{score} / {max}</p>
          <p className="mb-6 text-ink-muted">{results.filter(r => r.correct).length} of {results.length} right calls.</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={load} className="btn-primary">Another round</button>
            {(Object.keys(MODE_INFO) as DrillMode[]).filter(m => m !== mode).map(m => (
              <button key={m} onClick={() => go({ ...route, mode: m })} className="btn-secondary">Try {MODE_INFO[m].title}</button>
            ))}
            {subject.objectionIds.length > 0 && (
              <button onClick={() => onFullBattle(subject.objectionIds, route.kind === 'topic' ? route.id : undefined, pack.id)} className="btn-secondary">Full examination drill</button>
            )}
          </div>
        </div>
      )}
    </Page>
  );
}
