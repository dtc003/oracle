import OpenAI from 'openai';

export const config = { runtime: 'edge' };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// Models are configurable so you can upgrade without a code change.
const MODELS = {
  smart: process.env.OPENAI_MODEL_SMART || 'gpt-4.1',
  fast: process.env.OPENAI_MODEL_FAST || 'gpt-4.1-mini',
};

/**
 * Streams the completion as plain text. Streaming keeps long generations
 * (a full examination) inside Vercel's edge time-to-first-byte limit.
 */
export default async function handler(req: Request) {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!process.env.OPENAI_API_KEY) return json({ error: 'Server is missing OPENAI_API_KEY' }, 500);

  let stream: AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>;
  try {
    const { systemPrompt, prompt, maxTokens = 800, json: wantJson = false, tier = 'smart' } = await req.json();
    if (!systemPrompt || !prompt) return json({ error: 'Missing systemPrompt or prompt' }, 400);
    if (String(systemPrompt).length + String(prompt).length > 1_500_000) return json({ error: 'Prompt too large' }, 413);

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    stream = await openai.chat.completions.create({
      model: tier === 'fast' ? MODELS.fast : MODELS.smart,
      max_completion_tokens: Math.min(Number(maxTokens) || 800, 16000),
      stream: true,
      ...(wantJson ? { response_format: { type: 'json_object' as const } } : {}),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
    });
  } catch (error: unknown) {
    console.error('OpenAI API error:', error);
    const status = (error as { status?: number }).status;
    return json({ error: error instanceof Error ? error.message : 'Failed to generate AI response' }, status && status < 600 ? status : 500);
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta?.content;
          if (delta) controller.enqueue(encoder.encode(delta));
        }
      } catch (error) {
        console.error('OpenAI stream error:', error);
        controller.enqueue(encoder.encode('\n[[STREAM_ERROR]]'));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}
