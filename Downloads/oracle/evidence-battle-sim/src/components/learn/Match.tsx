import { useCallback, useEffect, useRef, useState } from 'react';
import { User } from '../../types';
import { DECKS, Deck, boardKey, deckLabel, inDeck, matchable } from '../../content/learn/decks';
import { LearnPack, useLearnPack } from '../../content/learn';
import { Board, MATCH_PAIRS, formatTime, getBoard, localBest, saveBoardSettings, saveLocalBest, submitTime } from '../../services/match';
import { BackLink, Page, Spinner } from '../ui';
import { BetaBadge } from './parts';
import { LearnRoute } from './route';

interface Tile { key: string; cardId: string; side: 'number' | 'name'; text: string }

const PENALTY_MS = 1000;
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function dealTiles(pack: LearnPack, deck: Deck): Tile[] {
  const pool = shuffle(matchable(pack).filter(c => inDeck(pack, deck, c)));
  const picked: typeof pool = [];
  const names = new Set<string>();
  for (const c of pool) {
    if (picked.length === MATCH_PAIRS) break;
    if (names.has(c.name.toLowerCase())) continue;
    names.add(c.name.toLowerCase());
    picked.push(c);
  }
  return shuffle(picked.flatMap(c => [
    { key: `${c.id}#n`, cardId: c.id, side: 'number' as const, text: c.label.replace(/^Rule /, '') },
    { key: `${c.id}#t`, cardId: c.id, side: 'name' as const, text: c.name },
  ]));
}

/* ------------------------------------------------------------------ */

function Toggle({ on, onChange, disabled }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button role="switch" aria-checked={on} disabled={disabled} onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-ink' : 'bg-line-strong'} ${disabled ? 'opacity-50' : ''}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  );
}

function Leaderboard({ board: boardId, label, user, onLogin, refreshKey }: { board: string; label: string; user: User | null; onLogin: () => void; refreshKey: number }) {
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState('');
  const [nickname, setNickname] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState('');

  const load = useCallback(() => {
    setError('');
    getBoard(boardId).then(b => { setBoard(b); if (b.me?.nickname) setNickname(b.me.nickname); }).catch(e => setError(e.message));
  }, [boardId]);

  useEffect(() => { setBoard(null); load(); }, [load, refreshKey, user?.id]);

  const setOptIn = async (on: boolean) => {
    setSaving(true); setSaveErr('');
    try { await saveBoardSettings(on, nickname); load(); } catch (e) { setSaveErr(e instanceof Error ? e.message : 'Could not save.'); }
    setSaving(false);
  };

  const me = board?.me;

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <p className="eyebrow">Leaderboard · {label}</p>
        {board && <span className="text-xs text-ink-muted">{me ? `${me.total} players` : ''}</span>}
      </div>
      {error && <p className="text-sm text-oxblood">{error}</p>}
      {!board && !error && <p className="flex items-center gap-2 text-sm text-ink-muted"><Spinner /> Loading</p>}
      {board && (board.entries.length === 0
        ? <p className="text-sm text-ink-muted">No times yet. Be the first.</p>
        : (
          <ol className="divide-y divide-line">
            {board.entries.map(e => (
              <li key={e.rank} className={`flex items-center gap-3 py-1.5 text-sm ${e.you ? 'font-semibold text-ink' : 'text-ink-soft'}`}>
                <span className="w-6 text-right font-serif text-ink-faint">{e.rank}</span>
                <span className="flex-1 truncate">{e.nickname}{e.you ? ' (you)' : ''}</span>
                <span className="tabular-nums">{formatTime(e.ms)}</span>
              </li>
            ))}
          </ol>
        ))}

      <div className="mt-5 border-t border-line pt-4">
        {!user ? (
          <div className="space-y-2 text-sm text-ink-muted">
            <p>Sign in to save your best times and, if you want, show them on the leaderboard.</p>
            <button onClick={onLogin} className="btn-secondary">Sign in</button>
          </div>
        ) : me && (
          <div className="space-y-3">
            <p className="text-sm text-ink-soft">
              Your best: <span className="font-medium">{me.best != null ? formatTime(me.best) : 'none yet'}</span>
              {me.optIn && me.rank != null && <> · <span className="font-medium">#{me.rank}</span> of {me.total}</>}
            </p>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm">Show me on the leaderboard</span>
              <Toggle on={me.optIn} disabled={saving || (!me.optIn && nickname.trim().length < 2)} onChange={setOptIn} />
            </div>
            {!me.optIn && (
              <div>
                <input className="input" value={nickname} maxLength={20} onChange={e => setNickname(e.target.value)} placeholder="Pick a nickname (shown publicly)" />
                <p className="mt-1 text-xs text-ink-muted">Only your nickname and best time are shown. Never your name or email.</p>
              </div>
            )}
            {me.optIn && <p className="text-xs text-ink-muted">Showing as <span className="font-medium text-ink">{me.nickname}</span>. Turn off anytime to remove your times.</p>}
            {saveErr && <p className="text-sm text-oxblood">{saveErr}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function Match({ go, user, onLogin }: { go: (r: LearnRoute) => void; user: User | null; onLogin: () => void }) {
  const pack = useLearnPack();
  const [deck, setDeck] = useState<Deck>(() => (localStorage.getItem('oracle.matchDeck') as Deck) || 'rules');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [penalty, setPenalty] = useState(0);
  const [flash, setFlash] = useState(0);
  const [now, setNow] = useState(0);
  const [finalMs, setFinalMs] = useState(0);
  const [result, setResult] = useState<{ isBest: boolean; best: number | null; prevBest: number | null } | null>(null);
  const [refresh, setRefresh] = useState(0);
  const startRef = useRef(0);
  const board = boardKey(pack, deck);

  const pickDeck = (d: Deck) => { setDeck(d); try { localStorage.setItem('oracle.matchDeck', d); } catch { /* ignore */ } };

  const start = () => {
    setTiles(dealTiles(pack, deck)); setMatched(new Set()); setSelected(null); setWrong([]);
    setPenalty(0); setResult(null); startRef.current = performance.now(); setNow(0); setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const t = setInterval(() => setNow(performance.now() - startRef.current), 100);
    return () => clearInterval(t);
  }, [phase]);

  const finish = useCallback(async (ms: number) => {
    setFinalMs(ms); setPhase('done');
    if (!user) {
      const prev = localBest(board);
      setResult({ isBest: saveLocalBest(board, ms), best: Math.min(ms, prev ?? ms), prevBest: prev });
      return;
    }
    try {
      const r = await submitTime(board, ms);
      setResult(r.recorded ? { isBest: !!r.isBest, best: r.best ?? ms, prevBest: r.prevBest ?? null } : { isBest: false, best: null, prevBest: null });
    } catch {
      setResult(null);
    }
    setRefresh(x => x + 1);
  }, [board, user]);

  const click = (t: Tile) => {
    if (phase !== 'playing' || matched.has(t.cardId) || wrong.length) return;
    if (!selected) return setSelected(t.key);
    if (selected === t.key) return setSelected(null);
    const first = tiles.find(x => x.key === selected)!;
    if (first.cardId === t.cardId) {
      const next = new Set(matched).add(t.cardId);
      setMatched(next); setSelected(null);
      if (next.size === MATCH_PAIRS) finish(Math.round(performance.now() - startRef.current + penalty));
    } else {
      setWrong([first.key, t.key]); setSelected(null);
      setPenalty(p => p + PENALTY_MS); setFlash(f => f + 1);
      setTimeout(() => setWrong([]), 450);
    }
  };

  const elapsed = now + penalty;

  return (
    <Page>
      <BackLink onClick={() => go({ view: 'home' })}>All rules</BackLink>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <p className="eyebrow mb-3">Match <BetaBadge /></p>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h1 className="text-4xl">Match the rule to its number</h1>
            {phase === 'playing' && (
              <div className="flex items-baseline gap-3">
                {flash > 0 && <span key={flash} className="animate-[fadeUp_700ms_ease-out_forwards] text-sm font-semibold text-oxblood">+1s</span>}
                <span className="font-serif text-4xl tabular-nums">{formatTime(elapsed)}</span>
              </div>
            )}
          </div>

          {phase === 'ready' && (
            <div className="card p-6">
              <p className="mb-4 text-ink-soft">{pack.rulesName}. Six rule numbers, six names. Click a number, then its name (or the other way around). Every wrong pair adds a second. Clear the board as fast as you can.</p>
              <p className="eyebrow mb-2">Deck</p>
              <div className="mb-6 flex flex-wrap gap-2">
                {DECKS.map(d => (
                  <button key={d.id} onClick={() => pickDeck(d.id)}
                    className={`rounded-full border px-3 py-1.5 text-sm ${deck === d.id ? 'border-ink bg-ink text-paper' : 'border-line-strong text-ink-soft hover:border-ink'}`}>{deckLabel(pack, d.id)}</button>
                ))}
              </div>
              <button onClick={start} className="btn-primary px-8 py-3 text-base">Start</button>
            </div>
          )}

          {phase === 'playing' && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {tiles.map(t => {
                const isMatched = matched.has(t.cardId);
                const isSel = selected === t.key;
                const isWrong = wrong.includes(t.key);
                return (
                  <button key={t.key} onClick={() => click(t)} disabled={isMatched}
                    className={`flex min-h-[104px] items-center justify-center rounded-lg border px-3 py-4 text-center transition-all duration-200
                      ${isMatched ? 'pointer-events-none scale-95 border-transparent opacity-0' : ''}
                      ${isWrong ? 'animate-[shake_300ms] border-oxblood bg-oxblood-tint' : isSel ? 'border-ink bg-ink text-paper' : 'border-line-strong bg-surface hover:border-ink'}`}>
                    {t.side === 'number'
                      ? <span className="font-serif text-2xl">{t.text}</span>
                      : <span className={`leading-snug ${t.text.length > 80 ? 'text-[12px]' : t.text.length > 45 ? 'text-[13px]' : 'text-[15px]'}`}>{t.text}</span>}
                  </button>
                );
              })}
            </div>
          )}

          {phase === 'done' && (
            <div className="card p-8 text-center">
              <p className="eyebrow mb-2">Board cleared</p>
              <p className="font-serif text-6xl tabular-nums">{formatTime(finalMs)}</p>
              {penalty > 0 && <p className="mt-1 text-sm text-ink-muted">includes {penalty / 1000}s of penalties</p>}
              {result && (
                <p className={`mt-4 ${result.isBest ? 'font-medium text-verdict-sustained' : 'text-ink-muted'}`}>
                  {result.isBest ? (result.prevBest != null ? `New personal best! Previous: ${formatTime(result.prevBest)}` : 'Your first time on this deck is in.')
                    : result.best != null ? `Your best is ${formatTime(result.best)}.` : ''}
                </p>
              )}
              {!user && <p className="mt-2 text-sm text-ink-muted">Saved in this browser. Sign in to keep it and join the leaderboard.</p>}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <button onClick={start} className="btn-primary px-6 py-3">Play again</button>
                <button onClick={() => setPhase('ready')} className="btn-secondary px-6 py-3">Change deck</button>
                <button onClick={() => go({ view: 'cards' })} className="btn-ghost px-6 py-3">Study flashcards</button>
              </div>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Leaderboard board={board} label={`${pack.id === 'UTAH' ? 'Utah · ' : ''}${deckLabel(pack, deck)}`} user={user} onLogin={onLogin} refreshKey={refresh} />
        </aside>
      </div>
    </Page>
  );
}
