import OpenAI from 'openai';

export const config = { runtime: 'edge' };

const VOICES = new Set(['alloy', 'ash', 'ballad', 'coral', 'echo', 'fable', 'onyx', 'nova', 'sage', 'shimmer', 'verse']);

export default async function handler(req: Request) {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  if (!process.env.OPENAI_API_KEY) return new Response('Server is missing OPENAI_API_KEY', { status: 500 });

  try {
    const { text, voice = 'alloy', instructions } = await req.json();
    if (!text || typeof text !== 'string') return new Response('Missing text', { status: 400 });

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const speech = await openai.audio.speech.create({
      model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
      voice: VOICES.has(voice) ? voice : 'alloy',
      input: text.slice(0, 3000),
      ...(instructions ? { instructions: String(instructions).slice(0, 500) } : {}),
      response_format: 'mp3',
    });

    return new Response(speech.body, {
      status: 200,
      headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    console.error('TTS error:', error);
    return new Response(error instanceof Error ? error.message : 'TTS failed', { status: 500 });
  }
}
