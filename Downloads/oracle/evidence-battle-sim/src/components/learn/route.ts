import { DrillMode } from '../../services/learnAI';
import type { LearnRuleset } from '../../content/learn/packs';

export type LearnRoute =
  | { view: 'home' }
  | { view: 'topic'; id: string }
  | { view: 'rule'; id: string }
  | { view: 'cards' }
  | { view: 'match' }
  | { view: 'practice'; kind: 'topic' | 'rule'; id: string; mode: DrillMode };

const MODES: DrillMode[] = ['OBJECT', 'DEFEND', 'JUDGE'];

/** Path segments after "#learn", without a leading "utah". */
function segments(hash: string): { parts: string[]; utah: boolean } | null {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] !== 'learn') return null;
  const rest = parts.slice(1);
  const utah = rest[0] === 'utah';
  return { parts: utah ? rest.slice(1) : rest, utah };
}

/** #learn/rule/803 (AMTA) or #learn/utah/rule/803 (Utah) ↔ route, so lessons can be linked and shared. */
export function parseLearnHash(hash: string): LearnRoute | null {
  const seg = segments(hash);
  if (!seg) return null;
  const [a, b, c, d] = seg.parts;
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

/** The rulebook a Learn link names. A link without "utah" is AMTA, so older links keep working. */
export function parseLearnRuleset(hash: string): LearnRuleset | null {
  const seg = segments(hash);
  return seg ? (seg.utah ? 'UTAH' : 'AMTA') : null;
}

/** True for the bare "#learn" link the top bar uses, which should open the student's last rulebook. */
export const isBareLearnHash = (hash: string) => /^#\/?learn\/?$/.test(hash);

export function learnHash(r: LearnRoute, ruleset: LearnRuleset = 'AMTA'): string {
  const base = ruleset === 'UTAH' ? '#learn/utah' : '#learn';
  switch (r.view) {
    case 'home': return base;
    case 'topic': return `${base}/topic/${r.id}`;
    case 'rule': return `${base}/rule/${encodeURIComponent(r.id)}`;
    case 'cards': return `${base}/cards`;
    case 'match': return `${base}/match`;
    case 'practice': return `${base}/practice/${r.kind}/${encodeURIComponent(r.id)}/${r.mode.toLowerCase()}`;
  }
}
