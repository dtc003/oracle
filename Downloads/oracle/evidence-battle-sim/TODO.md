# Objection Oracle: to-do

Known issues and follow-ups. Newest at the top of each section. Check items off as they're done.

## Dallin's ideas to discuss

Recorded December 21, 2026 so we can talk them through. These are open questions, not decisions. The "Suggestions" under each are Claude's starting points, not part of Dallin's notes.

- [ ] **"I want to leverage a spirit of competition."**
  - Suggestions: grow the Match leaderboard (weekly and all-time boards, a board per school or team), a head-to-head mode where two students object to the same examination and compare scores, streaks and badges in Learn mode, and coach-made team challenges with a join code.
- [ ] **"I want to wireframe for purchasers?"** Who is the buyer: a coach, a program director, a school, or a student's family?
  - Suggestions: sketch a coach view (roster, assign drills, see each student's progress), a team pricing page, and a short demo path for a coach deciding whether to buy.
- [ ] **"I want to improve the learning content. How?"** Dallin's options: books, existing lectures and things, make our own, or making videos with Matthew ("could be fun").
  - Suggestions: finish the coach review of the current lessons first (see below). Check permission before building on books or other people's lectures. Short videos per core topic, embedded in each lesson, would pair well with making our own.
- [ ] **"I want to build more study games. Options here?"**
  - Suggestions: a speed round (hear a question, object or pass within a few seconds), "spot the objection" in a written transcript, a hearsay-or-not sorter, a rule-number ladder that gets faster as you go, and a "be the judge" game that scores your rulings.
- [ ] **"I want to launch the check my content model."**
  - Suggestions: questions to settle are how many free checks to give, whether checks are Pro-only after that or sold one at a time, and when to launch. The open items below (deploy the Firestore rules, one real end-to-end check, saving checks to the account) come first.

## Before merging `learn-and-check` to main

- [ ] **Deploy the Firestore rules.** `firestore.rules` now locks `matchProfiles`, `matchBests` and `matchBoards` (Match game leaderboard), `usage/{uid}` (free content-check counter), plus `feedback`, `accessCodes`, `checkoutClaims`, and saved cases. Until deployed, a database still in test mode would let a user reset their own free check. Run `firebase deploy --only firestore:rules`, or paste the file into Firebase console → Firestore → Rules.
- [ ] **Coach review of Learn mode lessons.** All lessons are drafts (`src/content/learn/topics.ts`, `src/content/learn/lessons.ts`). Review the nine core topics and the "In real courtrooms" notes first. Corrections from the in-app "Suggest a correction" link arrive in the Discord feedback channel, tagged `[Lesson correction: …]`.
- [ ] **Run one real content check end to end** on the preview (free account and Pro), including a refund when the AI call fails.
- [ ] **Test a real 200 to 300 page case packet** in "Your case" and in Check my content:
  - The fast model narrows packets over 150,000 characters (`focusMaterials` in `src/services/ai.ts`). Confirm it copies the witness statement word for word and doesn't drop exhibits.
  - Its output is capped at 16,000 tokens (about 50 pages). A witness with a very long deposition plus many exhibits could be cut off; if so, split extraction into two calls.
  - Vercel edge functions must start responding within 25 seconds. Confirm the first streamed bytes arrive in time when the model reads ~250,000 tokens.
  - Saved cases are capped at about 1 MB (Firestore's document limit), roughly 300 pages. Larger packets work but can't be saved; to save them, split into chunks or store in Firebase Storage.

## Security and cost

- [ ] **Match leaderboard can be gamed.** Times come from the browser, so a determined student could post a fake time through the API. The server ignores anything under 2.5 seconds for six pairs. If cheating shows up: have the server deal each board and time it (issue a signed round token at Start, check the elapsed time on submit), and add a way to remove entries.
- [ ] **Leaderboard nicknames** pass a basic filter (2 to 20 letters or numbers, a short blocked-word list). Players are often minors; add a report or remove button if a bad name gets through.

- [ ] **`/api/ai` has no authentication or rate limiting.** Anyone who finds the endpoint can run prompts on our OpenAI key, and Learn mode's questions and drills are free to guests. Options: verify the Firebase ID token in the edge function (with `jose` and Google's public keys), give guests a small per-IP daily allowance (Upstash or Vercel KV), and cap tokens per user per day.
- [ ] **OpenAI rate limits and cost with large uploads.** Uploads were raised (rules 220k characters, case law 120k, case packets 1M). Every battle call resends the full rules (about 15k tokens), and a 250-page packet is about 250k tokens on the fast model. Check the OpenAI account's usage tier: low tiers have per-minute token limits that a single large request can exceed. Consider OpenAI prompt caching (put the static rules first) and a cheaper model for grading.
- [ ] The content-check refund only works within 15 minutes of reserving a check, and only once. Revisit if users report lost checks.

## Product follow-ups

- [ ] Learn mode supports AMTA rules only. Later: split uploaded rules into rules, generate lessons once per upload, and compare them to the federal rules.
- [ ] The bundled Midlands case law (`src/content/amtaCaseLaw.ts`) looks truncated: *Herrera v. Olmsted* ends mid-sentence. Re-extract it from the current AMTA case packet, then run `node scripts/build-learn-data.mjs`.
- [ ] Each season: update `src/content/amtaRules.ts` (and its version date), rerun `node scripts/build-learn-data.mjs`, and recheck lessons whose rule text changed. Recheck federal comparisons every December 1 (the date FRE amendments take effect).
- [ ] Check my content: consider saving checks to the account (Firestore) instead of only the browser, so they follow students across devices.

## Code health

- [ ] 25 lint errors predate this branch (`src/services/auth.ts`, `firebase.ts`, `stripe.ts`, `api/create-checkout-session.ts`, `api/get-checkout-session.ts`, `api/webhooks/stripe.ts`, `src/context/BattleContext.tsx`). Mostly `any` types and unused imports.
- [ ] The main JavaScript bundle is over 1 MB. Lazy-load Learn mode and the lesson content.
- [ ] Local development shows a blank page without `VITE_FIREBASE_*` values in `.env.local`. Document this in the README or fail with a visible message.
