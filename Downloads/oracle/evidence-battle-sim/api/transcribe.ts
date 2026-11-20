import OpenAI from 'openai';

export const config = { runtime: 'edge' };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// Vocabulary hint improves accuracy on legal terms.
const LEGAL_PROMPT =
  'Courtroom argument about an evidentiary objection. Terms: objection, hearsay, leading, speculation, ' +
  'personal knowledge, foundation, relevance, prejudicial, Rule 403, 404, 602, 611, 701, 801, 802, 803, ' +
  'excited utterance, present sense impression, state of mind, effect on the listener, non-responsive, ' +
  'move to strike, compound, argumentative, asked and answered, unfair extrapolation, Your Honor.';

export default async function handler(req: Request) {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!process.env.OPENAI_API_KEY) return json({ error: 'Server is missing OPENAI_API_KEY' }, 500);

  try {
    const form = await req.formData();
    const file = form.get('audio');
    if (!(file instanceof File) || file.size === 0) return json({ error: 'Missing audio' }, 400);
    if (file.size > 20 * 1024 * 1024) return json({ error: 'Audio too large' }, 413);

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const result = await openai.audio.transcriptions.create({
      file,
      model: process.env.OPENAI_TRANSCRIBE_MODEL || 'gpt-4o-transcribe',
      prompt: LEGAL_PROMPT,
    });

    return json({ text: result.text?.trim() || '' });
  } catch (error: unknown) {
    console.error('Transcription error:', error);
    return json({ error: error instanceof Error ? error.message : 'Transcription failed' }, 500);
  }
}
