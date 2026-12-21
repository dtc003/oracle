import { adminDb, requireToken } from './_lib/firebaseAdmin.js';

/**
 * Match game times and the opt-in leaderboard.
 *
 * Firestore (server-only; see firestore.rules):
 *   matchProfiles/{uid}              { optIn, nickname }
 *   matchBests/{uid}                 { bests: { [deck]: ms } }   every signed-in player's personal bests
 *   matchBoards/{deck}/scores/{uid}  { ms, nickname, at }        only players who opted in
 *
 * GET  ?deck=rules (or utah-rules)                          → top 20 (+ your best, rank and settings when signed in)
 * POST { action: 'submit', deck, ms }        → record a finished round
 * POST { action: 'settings', optIn, nickname } → join or leave the leaderboard
 */

const BASE_DECKS = ['all', 'rules', 'subs', 'core', 'hearsay'] as const;
/** AMTA boards use the plain deck name; Utah boards are prefixed. */
export const DECKS = [...BASE_DECKS, ...BASE_DECKS.map(d => `utah-${d}` as const)];
type Deck = typeof DECKS[number];
const PAIRS = 6;
/** Faster than this for six pairs isn't humanly possible; such submissions are ignored. */
const MIN_MS = 2500;
const MAX_MS = 15 * 60 * 1000;

const BLOCKED = ['fuck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'nigg', 'fag', 'slut', 'whore', 'rape', 'nazi', 'hitler', 'porn', 'sex', 'penis', 'vagina', 'asshole', 'retard'];

function cleanNickname(raw: unknown): string | null {
  const s = String(raw ?? '').replace(/\s+/g, ' ').trim();
  if (s.length < 2 || s.length > 20) return null;
  if (!/^[\p{L}\p{N} ._-]+$/u.test(s)) return null;
  const flat = s.toLowerCase().replace(/[^a-z]/g, '').replace(/0/g, 'o');
  if (BLOCKED.some(w => flat.includes(w))) return null;
  return s;
}

const isDeck = (d: unknown): d is Deck => DECKS.includes(d as Deck);

async function optionalUid(req: { headers: Record<string, string | string[] | undefined> }): Promise<string | null> {
  const h = req.headers['authorization'];
  if (!h) return null;
  try { return (await requireToken(req)).uid; } catch { return null; }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default async function handler(req: any, res: any) {
  const db = adminDb();
  try {
    if (req.method === 'GET') {
      const deck = req.query?.deck;
      if (!isDeck(deck)) return res.status(400).json({ error: 'Unknown deck' });
      const board = db.collection('matchBoards').doc(deck).collection('scores');
      const uid = await optionalUid(req);
      const top = await board.orderBy('ms').limit(20).get();
      const entries = top.docs.map((d, i) => ({ rank: i + 1, nickname: d.data().nickname as string, ms: d.data().ms as number, you: d.id === uid }));
      let me = null;
      if (uid) {
        const [profile, bests] = await Promise.all([db.collection('matchProfiles').doc(uid).get(), db.collection('matchBests').doc(uid).get()]);
        const best: number | null = bests.data()?.bests?.[deck] ?? null;
        const optIn = profile.data()?.optIn === true;
        let rank: number | null = null;
        if (optIn && best != null) rank = (await board.where('ms', '<', best).count().get()).data().count + 1;
        const total = (await board.count().get()).data().count;
        me = { best, rank, total, optIn, nickname: (profile.data()?.nickname as string) ?? '' };
      }
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ deck, entries, me });
    }

    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const { uid } = await requireToken(req);
    const body = req.body ?? {};

    if (body.action === 'settings') {
      const optIn = body.optIn === true;
      const profileRef = db.collection('matchProfiles').doc(uid);
      const prev = (await profileRef.get()).data() ?? {};
      const nickname = optIn ? cleanNickname(body.nickname ?? prev.nickname) : (prev.nickname ?? null);
      if (optIn && !nickname) return res.status(400).json({ error: 'Pick a nickname of 2 to 20 letters or numbers. Keep it clean; it\'s shown publicly.' });
      await profileRef.set({ optIn, nickname: nickname ?? null, updatedAt: Date.now() }, { merge: true });
      const bests: Record<string, number> = (await db.collection('matchBests').doc(uid).get()).data()?.bests ?? {};
      const batch = db.batch();
      for (const deck of DECKS) {
        const ref = db.collection('matchBoards').doc(deck).collection('scores').doc(uid);
        if (optIn && bests[deck] != null) batch.set(ref, { ms: bests[deck], nickname, at: Date.now() });
        else batch.delete(ref);
      }
      await batch.commit();
      return res.status(200).json({ ok: true, optIn, nickname });
    }

    if (body.action === 'submit') {
      const deck = body.deck;
      const ms = Math.round(Number(body.ms));
      if (!isDeck(deck)) return res.status(400).json({ error: 'Unknown deck' });
      if (Number(body.pairs) !== PAIRS || !Number.isFinite(ms) || ms < MIN_MS || ms > MAX_MS) {
        return res.status(200).json({ recorded: false });
      }
      const bestsRef = db.collection('matchBests').doc(uid);
      const prevBest: number | null = (await bestsRef.get()).data()?.bests?.[deck] ?? null;
      const isBest = prevBest == null || ms < prevBest;
      const best = isBest ? ms : prevBest!;
      if (isBest) {
        await bestsRef.set({ bests: { [deck]: ms }, updatedAt: Date.now() }, { merge: true });
        const profile = (await db.collection('matchProfiles').doc(uid).get()).data();
        if (profile?.optIn && profile.nickname) {
          await db.collection('matchBoards').doc(deck).collection('scores').doc(uid).set({ ms, nickname: profile.nickname, at: Date.now() });
        }
      }
      return res.status(200).json({ recorded: true, isBest, best, prevBest });
    }

    return res.status(400).json({ error: 'Unknown action' });
  } catch (error: unknown) {
    const status = (error as { status?: number }).status || 500;
    console.error('match error:', error);
    return res.status(status).json({ error: error instanceof Error ? error.message : 'Something went wrong.' });
  }
}
