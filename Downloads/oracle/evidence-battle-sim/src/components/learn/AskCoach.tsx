import { useState } from 'react';
import { askAboutLesson } from '../../services/learnAI';
import { useLearnPack } from '../../content/learn';
import { Spinner } from '../ui';

interface Msg { role: 'student' | 'coach'; text: string }

export function AskCoach({ lesson, starters }: {
  lesson: { title: string; ruleRefs: string[]; summary: string; explanation: string[]; realWorld: string[]; caseIds: string[] };
  starters: string[];
}) {
  const pack = useLearnPack();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    setError('');
    setBusy(true);
    const history = msgs;
    setMsgs(m => [...m, { role: 'student', text }]);
    setQ('');
    try {
      const answer = await askAboutLesson(lesson, history, text, pack);
      setMsgs(m => [...m, { role: 'coach', text: answer }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not get an answer.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card p-5">
      {msgs.length === 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {starters.map(s => (
            <button key={s} onClick={() => ask(s)} className="rounded-full border border-line-strong px-3 py-1.5 text-sm text-ink-soft hover:border-ink">{s}</button>
          ))}
        </div>
      )}
      {msgs.length > 0 && (
        <div className="mb-4 space-y-4">
          {msgs.map((m, i) => (
            <div key={i} className={m.role === 'student' ? 'text-right' : ''}>
              <div className={`inline-block max-w-[92%] whitespace-pre-wrap rounded-lg px-4 py-2.5 text-left text-[15px] leading-relaxed ${m.role === 'student' ? 'bg-ink text-paper' : 'bg-paper text-ink-soft'}`}>{m.text}</div>
            </div>
          ))}
          {busy && <p className="flex items-center gap-2 text-sm text-ink-muted"><Spinner /> Thinking</p>}
        </div>
      )}
      <form onSubmit={e => { e.preventDefault(); ask(q); }} className="flex gap-2">
        <input className="input" value={q} onChange={e => setQ(e.target.value)} placeholder="Ask anything about this rule…" />
        <button disabled={busy || !q.trim()} className="btn-primary shrink-0">Ask</button>
      </form>
      {error && <p className="mt-2 text-sm text-oxblood">{error}</p>}
      <p className="mt-3 text-xs text-ink-muted">Answers come from an AI coach using the {pack.shortName} rules. Check anything important with your coach.</p>
    </div>
  );
}
