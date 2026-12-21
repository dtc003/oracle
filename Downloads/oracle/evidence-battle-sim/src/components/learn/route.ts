import { DrillMode } from '../../services/learnAI';

export type LearnRoute =
  | { view: 'home' }
  | { view: 'topic'; id: string }
  | { view: 'rule'; id: string }
  | { view: 'cards' }
  | { view: 'match' }
  | { view: 'practice'; kind: 'topic' | 'rule'; id: string; mode: DrillMode };

const MODES: DrillMode[] = ['OBJECT', 'DEFEND', 'JUDGE'];

/** #learn/rule/803 ↔ route, so lessons can be linked and shared. */
export function parseLearnHash(hash: string): LearnRoute | null {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] !== 'learn') return null;
  const [, a, b, c, d] = parts;
  if (a === 'topic' && b) return { view: 'topic', id: b };
  if (a === 'rule' && b) return { view: 'rule', id: b };
  if (a === 'cards') return { view: 'cards' };
  if (a === 'match') return { view: 'match' };
  if (a === 'practice' && (b === 'topic' || b === 'rule') && c) {
    const mode = MODES.find(m => m.toLowerCase() === (d || '').toLowerCase()) ?? 'OBJECT';
    return { view: 'practice', kind: b, id: c, mode };
  }
  return { view: 'home' };
}

export function learnHash(r: LearnRoute): string {
  switch (r.view) {
    case 'home': return '#learn';
    case 'topic': return `#learn/topic/${r.id}`;
    case 'rule': return `#learn/rule/${r.id}`;
    case 'cards': return '#learn/cards';
    case 'match': return '#learn/match';
    case 'practice': return `#learn/practice/${r.kind}/${r.id}/${r.mode.toLowerCase()}`;
  }
}
