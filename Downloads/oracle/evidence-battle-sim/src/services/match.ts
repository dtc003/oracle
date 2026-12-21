import { auth } from './firebase';

export const MATCH_PAIRS = 6;

export interface BoardEntry { rank: number; nickname: string; ms: number; you: boolean }
export interface BoardMe { best: number | null; rank: number | null; total: number; optIn: boolean; nickname: string }
/** A leaderboard key: a deck id, prefixed with "utah-" for the Utah rules. */
export interface Board { deck: string; entries: BoardEntry[]; me: BoardMe | null }

async function authHeader(): Promise<Record<string, string>> {
  const token = await auth.currentUser?.getIdToken().catch(() => undefined);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function read<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not reach the leaderboard.');
  return data as T;
}

export async function getBoard(deck: string): Promise<Board> {
  return read(await fetch(`/api/match?deck=${deck}`, { headers: await authHeader() }));
}

export async function submitTime(deck: string, ms: number): Promise<{ recorded: boolean; isBest?: boolean; best?: number; prevBest?: number | null }> {
  return read(await fetch('/api/match', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeader()) },
    body: JSON.stringify({ action: 'submit', deck, ms, pairs: MATCH_PAIRS }),
  }));
}

export async function saveBoardSettings(optIn: boolean, nickname: string): Promise<{ optIn: boolean; nickname: string }> {
  return read(await fetch('/api/match', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeader()) },
    body: JSON.stringify({ action: 'settings', optIn, nickname }),
  }));
}

export const formatTime = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

/** Guests' bests stay in this browser. */
const LOCAL = 'oracle.matchBests';
export function localBest(deck: string): number | null {
  try { return JSON.parse(localStorage.getItem(LOCAL) || '{}')[deck] ?? null; } catch { return null; }
}
export function saveLocalBest(deck: string, ms: number): boolean {
  const prev = localBest(deck);
  if (prev != null && prev <= ms) return false;
  try { const all = JSON.parse(localStorage.getItem(LOCAL) || '{}'); all[deck] = ms; localStorage.setItem(LOCAL, JSON.stringify(all)); } catch { /* ignore */ }
  return true;
}
