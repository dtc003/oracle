import { useCallback, useEffect, useMemo, useState } from 'react';
import { LESSON_BY_RULE, RULE_CARDS, TOPICS, baseRule } from '../../content/learn';
import { BackLink, Page } from '../ui';
import { BetaBadge } from './parts';
import { LearnRoute } from './route';

type Deck = 'all' | 'rules' | 'subs' | 'hearsay' | 'core';
type Direction = 'number' | 'name';

const DECKS: { id: Deck; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'rules', label: 'Rules only' },
  { id: 'subs', label: 'Subsections' },
  { id: 'core', label: 'Core objections' },
  { id: 'hearsay', label: 'Hearsay (801–806)' },
];

const coreRules = new Set(TOPICS.flatMap(t => t.rules.map(baseRule)));

function inDeck(deck: Deck, c: typeof RULE_CARDS[number]) {
  switch (deck) {
    case 'rules': return c.level === 0;
    case 'subs': return c.level > 0;
    case 'hearsay': return Number(c.rule) >= 801 && Number(c.rule) <= 806;
    case 'core': return coreRules.has(c.rule);
    default: return true;
  }
}

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const STORE = 'oracle.cards';
const loadStats = (): Record<string, { right: number; wrong: number }> => { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch { return {}; } };
const saveStats = (s: Record<string, { right: number; wrong: number }>) => { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* ignore */ } };

export function Flashcards({ go }: { go: (r: LearnRoute) => void }) {
  const [deck, setDeck] = useState<Deck>('all');
  const [dir, setDir] = useState<Direction>('number');
  const [order, setOrder] = useState<string[]>([]);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [missed, setMissed] = useState<string[]>([]);
  const [right, setRight] = useState(0);
  const [stats, setStats] = useState(loadStats);

  const byId = useMemo(() => Object.fromEntries(RULE_CARDS.map(c => [c.id, c])), []);

  const start = useCallback((ids?: string[]) => {
    setOrder(shuffle(ids ?? RULE_CARDS.filter(c => inDeck(deck, c)).map(c => c.id)));
    setI(0); setFlipped(false); setMissed([]); setRight(0);
  }, [deck]);

  useEffect(() => { start(); }, [start]);

  const card = byId[order[i]];
  const finished = order.length > 0 && i >= order.length;

  const mark = useCallback((ok: boolean) => {
    if (!card) return;
    const next = { ...stats, [card.id]: { right: (stats[card.id]?.right ?? 0) + (ok ? 1 : 0), wrong: (stats[card.id]?.wrong ?? 0) + (ok ? 0 : 1) } };
    setStats(next); saveStats(next);
    if (ok) setRight(r => r + 1); else setMissed(m => [...m, card.id]);
    setFlipped(false); setI(x => x + 1);
  }, [card, stats]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') { e.preventDefault(); setFlipped(f => !f); }
      if (flipped && e.key === '1') mark(false);
      if (flipped && e.key === '2') mark(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, mark]);

  const front = card ? (dir === 'number' ? card.label : card.name) : '';
  const back = card ? (dir === 'number' ? card.name : card.label) : '';
  const lessonSummary = card && card.level === 0 ? LESSON_BY_RULE[card.rule]?.summary : undefined;

  return (
    <Page narrow>
      <BackLink onClick={() => go({ view: 'home' })}>All rules</BackLink>
      <p className="eyebrow mb-3">Flashcards <BetaBadge /></p>
      <h1 className="mb-6 text-4xl">Rule numbers and names</h1>

      <div className="mb-3 flex flex-wrap gap-2">
        {DECKS.map(d => (
          <button key={d.id} onClick={() => setDeck(d.id)}
            className={`rounded-full border px-3 py-1.5 text-sm ${deck === d.id ? 'border-ink bg-ink text-paper' : 'border-line-strong text-ink-soft hover:border-ink'}`}>
            {d.label} <span className="opacity-60">{RULE_CARDS.filter(c => inDeck(d.id, c)).length}</span>
          </button>
        ))}
      </div>
      <div className="mb-8 flex items-center gap-2 text-sm text-ink-muted">
        Show
        <button onClick={() => { setDir('number'); setFlipped(false); }} className={`rounded px-2 py-1 ${dir === 'number' ? 'bg-surface font-medium text-ink ring-1 ring-line-strong' : ''}`}>number → name</button>
        <button onClick={() => { setDir('name'); setFlipped(false); }} className={`rounded px-2 py-1 ${dir === 'name' ? 'bg-surface font-medium text-ink ring-1 ring-line-strong' : ''}`}>name → number</button>
      </div>

      {card && !finished && (
        <>
          <div className="mb-2 flex justify-between text-xs text-ink-muted">
            <span>{i + 1} of {order.length}</span>
            <span>{right} right · {missed.length} to review</span>
          </div>
          <button onClick={() => setFlipped(f => !f)}
            className="card flex min-h-[260px] w-full flex-col items-center justify-center px-8 py-10 text-center transition-shadow hover:shadow-sm">
            <span className="eyebrow mb-4">{flipped ? (dir === 'number' ? 'Name' : 'Number') : (dir === 'number' ? 'What is' : 'Which rule is')}</span>
            <span className={`font-serif leading-tight ${(flipped ? back : front).length > 60 ? 'text-2xl' : 'text-4xl'}`}>{flipped ? back : front}</span>
            {flipped && lessonSummary && <span className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted">{lessonSummary}</span>}
            {!flipped && <span className="mt-6 text-xs text-ink-faint">Click or press <span className="kbd">Space</span> to flip</span>}
          </button>
          {flipped ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button onClick={() => mark(false)} className="btn-secondary py-3">Missed it <span className="kbd ml-1">1</span></button>
              <button onClick={() => mark(true)} className="btn-primary py-3">Got it <span className="kbd ml-1 border-transparent bg-ink-soft text-paper">2</span></button>
            </div>
          ) : (
            <div className="mt-4 flex justify-between text-sm">
              <button onClick={() => go({ view: 'rule', id: card.rule })} className="btn-ghost px-0">Open Rule {card.rule} lesson</button>
              <button onClick={() => { setFlipped(false); setI(x => x + 1); }} className="btn-ghost px-0">Skip</button>
            </div>
          )}
        </>
      )}

      {finished && (
        <div className="card p-6">
          <p className="eyebrow mb-2">Deck complete</p>
          <p className="mb-6 font-serif text-4xl">{right} / {order.length}</p>
          <div className="flex flex-wrap gap-2">
            {missed.length > 0 && <button onClick={() => start(missed)} className="btn-primary">Review the {missed.length} you missed</button>}
            <button onClick={() => start()} className="btn-secondary">Shuffle and restart</button>
          </div>
        </div>
      )}
    </Page>
  );
}
