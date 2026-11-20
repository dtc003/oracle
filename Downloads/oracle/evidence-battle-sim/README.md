# Objection Oracle — Evidence Battle Simulator

Practice evidentiary objections the way they happen in trial: listen to an examination, object at the right moment, argue with opposing counsel, and get a ruling plus coaching on every call.

## How a session works

1. **Case file.** The AI drafts a full case: facts, exhibits, and the witness's sworn statement, including what the witness does and doesn't personally know. Case-Based mode builds this from your own facts.
2. **Examination plan.** Examining counsel outlines 12 beats, and a mix of evidentiary problems is planted where they'd naturally arise (about 55% of beats; the rest are clean). This plan is the **answer key**. Problem types you've missed before get planted more often.
3. **The examination.** Each question is generated along the plan, with the full transcript as context, so the examination builds the way a real one does. The question comes first, so you can object to it before it's answered. Then the answer comes, and you can object to that.
4. **Objection → argument → ruling.** Opposing counsel responds the way a real attorney would: withdraws, rephrases, or argues. You can rebut. The judge rules against the answer key and grades you on the right ground (0–4), rule citation (0–2), argument (0–2), and rebuttal (0–2), then gives a model objection.
5. **Session review.** Shows your catch rate, what you let in, unnecessary objections, and your results by objection type.

**Voice mode (Pro).** Counsel, the witness, and the judge each have their own voice. Say **"Objection!"** (Chrome/Edge) or press **Space** to interrupt. Your mic opens; argue out loud, and pause when you're done. Typed input always works as a fallback.

## Free vs Pro

| Free | Pro |
|---|---|
| AI-generated cases, typed objections and arguments, graded rulings, session review | Voice mode, your own rules of evidence (paste or upload), Case-Based mode, Scripted mode |

## Rulesets
- **Mock Trial (Midlands)**: the default. FRE-style numbering plus mock-trial objections such as unfair extrapolation. *The rule text is currently a teaching paraphrase; swap in the official Midlands text in `src/services/rules.ts`.*
- **Federal Rules of Evidence**
- **Your Rules (Pro)**: paste or upload a state's or competition's rules (.txt or .md). They become authoritative for the case, counsel, and judge.

## Architecture

```
src/services/ai.ts      content engine: case file → plan → keyed exchanges → counsel → ruling/grade
src/services/rules.ts   rulesets + objection taxonomy (ids, targets, rule numbers)
src/services/voice.ts   TTS playback, "objection" wake word, mic recording + transcription
src/hooks/useBattle.ts  session state machine (PREPARING → QUESTION → ANSWER → OBJECTING → COUNSEL → REBUTTAL → RULING → RULED → ENDED)
api/ai.ts               OpenAI chat (JSON mode), edge
api/tts.ts              OpenAI text-to-speech, edge
api/transcribe.ts       OpenAI speech-to-text, edge
api/claim-checkout-session.ts  links a paid Stripe checkout to the new account (server-side)
api/create-portal-session.ts   Stripe billing portal (verifies Firebase ID token)
api/webhooks/stripe.ts         subscription lifecycle (raw-body signature verification)
firestore.rules         clients can't change their own subscription tier
```

## Run locally

```bash
cp .env.example .env.local   # fill in at least OPENAI_API_KEY and the VITE_FIREBASE_* values
npm install
npm run dev                  # serves the app and the /api functions together
```

## Deploy (Vercel)

1. Set every variable from `.env.example` in Vercel → Project → Settings → Environment Variables.
2. Deploy the Firestore rules: `firebase deploy --only firestore:rules`, or paste `firestore.rules` into the console.
3. Stripe webhook → `https://<your-domain>/api/webhooks/stripe` with events `checkout.session.completed` and `customer.subscription.*`.
