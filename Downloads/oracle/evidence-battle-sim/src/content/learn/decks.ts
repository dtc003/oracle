import { RULE_CARDS, RuleCard } from './midlandsRules.generated';
import { TOPICS } from './topics';

export type Deck = 'all' | 'rules' | 'subs' | 'core' | 'hearsay';

export const DECKS: { id: Deck; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'rules', label: 'Rules only' },
  { id: 'subs', label: 'Subsections' },
  { id: 'core', label: 'Core objections' },
  { id: 'hearsay', label: 'Hearsay (801–806)' },
];

const coreRules = new Set(TOPICS.flatMap(t => t.rules.map(r => r.replace(/\(.*$/, ''))));

export function inDeck(deck: Deck, c: RuleCard): boolean {
  switch (deck) {
    case 'rules': return c.level === 0;
    case 'subs': return c.level > 0;
    case 'hearsay': return Number(c.rule) >= 801 && Number(c.rule) <= 806;
    case 'core': return coreRules.has(c.rule);
    default: return true;
  }
}

/** Cards usable in the match game: names that appear only once (no "In General" twins) and fit on a tile. */
const nameCounts = RULE_CARDS.reduce<Record<string, number>>((m, c) => { const k = c.name.toLowerCase(); m[k] = (m[k] ?? 0) + 1; return m; }, {});
export const MATCHABLE = RULE_CARDS.filter(c => nameCounts[c.name.toLowerCase()] === 1 && c.name.length <= 110);
