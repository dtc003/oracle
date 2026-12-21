import { ReactNode, useState } from 'react';
import { LessonExample, CaseRef, packCase, packExcerpt, packRule, ruleLabel, useLearnPack } from '../../content/learn';
import { sendFeedback } from '../../services/feedback';
import { Spinner } from '../ui';

export function BetaBadge() {
  return <span className="rounded-sm bg-oxblood px-1.5 py-0.5 align-middle text-[10px] font-semibold tracking-wide text-white">BETA</span>;
}

export function DraftNote() {
  const pack = useLearnPack();
  return (
    <p className="text-xs text-ink-muted">
      {pack.id === 'UTAH'
        ? 'Draft lesson, under coach review. The Utah rules are the rulebook for scoring; AMTA and "real courtrooms" notes are background.'
        : 'Draft lesson, under coach review. Midlands is the rulebook for scoring; "real courtrooms" notes are background.'}
    </p>
  );
}

export function Block({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="border-t border-line py-8">
      <h2 className="mb-4 text-2xl">{title}</h2>
      {children}
    </section>
  );
}

export function Paras({ items }: { items: string[] }) {
  return <div className="space-y-4 text-[15px] leading-relaxed text-ink-soft">{items.map((p, i) => <p key={i}>{p}</p>)}</div>;
}

export function Bullets({ items, numbered }: { items: string[]; numbered?: boolean }) {
  const Tag = numbered ? 'ol' : 'ul';
  return (
    <Tag className="space-y-2.5 text-[15px] leading-relaxed text-ink-soft">
      {items.map((t, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-[3px] shrink-0 font-serif text-sm text-ink-faint">{numbered ? `${i + 1}.` : '—'}</span>
          <span>{t}</span>
        </li>
      ))}
    </Tag>
  );
}

export function Scripts({ items, label }: { items: string[]; label: string }) {
  return (
    <div>
      <p className="eyebrow mb-3">{label}</p>
      <div className="space-y-2">
        {items.map((s, i) => (
          <p key={i} className="rounded-md border-l-2 border-ink bg-surface px-4 py-2.5 font-serif text-[16px] leading-snug text-ink">{s}</p>
        ))}
      </div>
    </div>
  );
}

/** The official text for a rule reference in the current rulebook, collapsed by default when long. */
export function RuleText({ refNum, defaultOpen }: { refNum: string; defaultOpen?: boolean }) {
  const pack = useLearnPack();
  const r = packRule(pack, refNum);
  const text = packExcerpt(pack, refNum);
  const long = text.length > 700;
  const [open, setOpen] = useState(defaultOpen ?? !long);
  if (!r) return null;
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOpen(o => !o)} className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left">
        <span><span className="font-medium">{ruleLabel(pack, refNum)}</span> <span className="text-ink-muted">· {r.title}</span></span>
        <span className="text-xs text-ink-muted">{open ? 'Hide text' : 'Show official text'}</span>
      </button>
      {open && (
        <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap border-t border-line bg-paper/60 px-5 py-4 font-serif text-[15px] leading-relaxed text-ink-soft">{text}</pre>
      )}
    </div>
  );
}

const VERDICT_STYLE: Record<string, string> = {
  Objectionable: 'bg-oxblood-tint text-oxblood',
  Proper: 'bg-verdict-sustained-tint text-verdict-sustained',
  'Close call': 'bg-verdict-overruled-tint text-verdict-overruled',
};

/** An example the student can think about before revealing the answer. */
export function ExampleCard({ ex, n }: { ex: LessonExample; n: number }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="card p-5">
      <p className="eyebrow mb-2">Example {n}</p>
      <p className="mb-3 text-sm text-ink-muted">{ex.setup}</p>
      {ex.q && <p className="font-serif text-[17px] leading-snug"><span className="mr-2 text-ink-faint">Q.</span>{ex.q}</p>}
      {ex.a && <p className="mt-1.5 font-serif text-[17px] leading-snug text-ink-soft"><span className="mr-2 text-ink-faint">A.</span>{ex.a}</p>}
      {!shown ? (
        <button onClick={() => setShown(true)} className="btn-secondary mt-4">Would you object? Reveal</button>
      ) : (
        <div className="mt-4 border-t border-line pt-4">
          <span className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${VERDICT_STYLE[ex.verdict]}`}>{ex.verdict}</span>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{ex.why}</p>
        </div>
      )}
    </div>
  );
}

export function CaseList({ refs }: { refs: CaseRef[] }) {
  const pack = useLearnPack();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      {refs.map(ref => {
        const c = packCase(pack, ref.id);
        if (!c) return null;
        const isOpen = open === ref.id;
        return (
          <div key={ref.id} className="card">
            <button onClick={() => setOpen(isOpen ? null : ref.id)} className="w-full px-5 py-3.5 text-left">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-serif text-[17px] italic">{c.name} <span className="not-italic text-ink-muted">({c.year})</span></span>
                <span className="shrink-0 text-xs text-ink-muted">{isOpen ? 'Hide' : 'Read'}</span>
              </div>
              <p className="mt-1 text-sm text-ink-muted">{ref.why}</p>
            </button>
            {isOpen && <p className="border-t border-line px-5 py-4 font-serif text-[15px] leading-relaxed text-ink-soft">{c.text}</p>}
          </div>
        );
      })}
      <p className="pt-1 text-xs text-ink-muted">{pack.caseLawNote}</p>
    </div>
  );
}

/** Lets coaches and students flag an error in a lesson; goes to the feedback inbox. */
export function SuggestCorrection({ lessonKey, email }: { lessonKey: string; email?: string }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const send = async () => {
    if (text.trim().length < 3) return;
    setBusy(true);
    const r = await sendFeedback({ message: `[Lesson correction: ${lessonKey}] ${text.trim()}`, email, page: `learn/${lessonKey}` });
    setBusy(false);
    setDone(r.error ? r.error : 'Thanks. Your note was sent to the team.');
    if (!r.error) { setText(''); setOpen(false); }
  };
  return (
    <div>
      {!open ? (
        <button onClick={() => { setOpen(true); setDone(''); }} className="text-sm text-ink-muted underline decoration-line-strong underline-offset-4 hover:text-ink">Suggest a correction</button>
      ) : (
        <div className="space-y-2">
          <textarea className="input min-h-[90px]" value={text} onChange={e => setText(e.target.value)}
            placeholder="What's wrong or missing? Quote the line if you can." />
          <div className="flex gap-2">
            <button onClick={send} disabled={busy || text.trim().length < 3} className="btn-primary">{busy ? <Spinner /> : 'Send'}</button>
            <button onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
          </div>
        </div>
      )}
      {done && <p className="mt-2 text-sm text-ink-muted">{done}</p>}
    </div>
  );
}
