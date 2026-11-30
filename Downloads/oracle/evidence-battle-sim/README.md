# Objection Oracle — Evidence Battle Simulator

Practice evidentiary objections the way they happen in trial: listen to an examination, object at the right moment, argue with opposing counsel, and get a ruling plus coaching on every call.

## How a session works

1. **Case file.** The AI drafts a full case built around the witness type you pick (lay eyewitness, party, character, expert, police officer): facts, exhibits, and the witness's sworn statement, including what the witness does and doesn't personally know. "Your case" mode builds it from your own facts.
2. **The whole examination, written up front.** Counsel writes the complete direct or cross (about 14 exchanges), following that witness type's chapter structure (`src/content/examStructures.ts`). Evidentiary problems are planted where they'd naturally arise, in about half the exchanges; the rest are clean. The planted problems are the **answer key**. Problem types you've missed before get planted more often.
3. **The examination plays out.** The question comes first, so you can object to it before it's answered. Then the answer comes, and you can object to that. If an objection to a question is sustained, counsel rephrases.
4. **Objection → argument → ruling.** Opposing counsel responds the way a real attorney would: withdraws, rephrases, or argues. You can rebut. The judge rules against the answer key and grades you on the right ground (0–4), rule citation (0–2), argument (0–2), and rebuttal (0–2), then gives a model objection.
5. **Session review.** Shows your catch rate, what you let in, unnecessary objections, and your results by objection type.

**Voice mode (Pro).** Counsel, the witness, and the judge each have their own voice. Say **"Objection!"** (Chrome/Edge) or press **Space** to interrupt. Your mic opens; argue out loud, and pause when you're done. Typed input always works as a fallback.

## Free vs Pro

| Free | Pro |
|---|---|
| AI-generated cases, typed objections and arguments, graded rulings, session review | Voice mode, your own rules of evidence (paste or upload), Case-Based mode, Scripted mode |

## Rules of evidence
- **AMTA Rules of Evidence**: the default. *The rule text is currently a teaching paraphrase; swap in the official text in `src/services/rules.ts`.*
- **Upload your rules (Pro)**: upload a PDF (parsed in the browser with pdf.js), .txt, or .md. It becomes the authority for the case, counsel, and judge.

## Example examinations
Add real sample examinations to `src/content/exemplars/index.ts`. The generator uses the closest match by witness type and direct/cross as a style model (structure, pacing, question form). It never copies the facts.

## Architecture

```
src/services/ai.ts      content engine: case file → plan → keyed exchanges → counsel → ruling/grade
src/services/rules.ts   rulesets + objection taxonomy (ids, targets, rule numbers)
src/services/voice.ts   TTS playback, "objection" wake word, mic recording + transcription
src/hooks/useBattle.ts  session state machine (PREPARING → QUESTION → ANSWER → OBJECTING → COUNSEL → REBUTTAL → RULING → RULED → ENDED)
api/ai.ts               OpenAI chat (JSON mode), streamed so long generations don't hit the edge timeout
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
