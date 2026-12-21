import { RuleCard } from './midlandsRules.generated';
import { LearnPack } from './packs';

export type Deck = 'all' | 'rules' | 'subs' | 'core' | 'hearsay';

export const DECKS: { id: Deck; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'rules', label: 'Rules only' },
  { id: 'subs', label: 'Subsections' },
  { id: 'core', label: 'Core objections' },
  { id: 'hearsay', label: 'Hearsay (801–806)' },
];

export const deckLabel = (pack: LearnPack, deck: Deck) =>
  deck === 'hearsay' && pack.id === 'UTAH' ? 'Hearsay (801–805)' : DECKS.find(d => d.id === deck)?.label ?? deck;

const coreCache = new WeakMap<LearnPack, Set<string>>();
const coreRules = (pack: LearnPack) => {
  let s = coreCache.get(pack);
  if (!s) { s = new Set(pack.topics.flatMap(t => t.rules.map(r => r.replace(/\(.*$/, '')))); coreCache.set(pack, s); }
  return s;
};

export function inDeck(pack: LearnPack, deck: Deck, c: RuleCard): boolean {
  switch (deck) {
    case 'rules': return c.level === 0;
    case 'subs': return c.level > 0;
    case 'hearsay': return Number(c.rule) >= 801 && Number(c.rule) <= 806;
    case 'core': return coreRules(pack).has(c.rule);
    default: return true;
  }
}

/** Cards usable in the match game: names that appear only once (no "In General" twins) and fit on a tile. */
const matchCache = new WeakMap<LearnPack, RuleCard[]>();
export function matchable(pack: LearnPack): RuleCard[] {
  let m = matchCache.get(pack);
  if (!m) {
    const counts = pack.cards.reduce<Record<string, number>>((acc, c) => { const k = c.name.toLowerCase(); acc[k] = (acc[k] ?? 0) + 1; return acc; }, {});
    m = pack.cards.filter(c => counts[c.name.toLowerCase()] === 1 && c.name.length <= 110);
    matchCache.set(pack, m);
  }
  return m;
}

/** Leaderboard key: AMTA boards keep their original names; Utah boards are separate. */
export const boardKey = (pack: LearnPack, deck: Deck) => (pack.id === 'UTAH' ? `utah-${deck}` : deck);
