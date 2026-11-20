import OpenAI from 'openai';

export const config = { runtime: 'edge' };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// Models are configurable so you can upgrade without a code change.
const MODELS = {
  smart: process.env.OPENAI_MODEL_SMART || 'gpt-4.1',
  fast: process.env.OPENAI_MODEL_FAST || 'gpt-4.1-mini',
};

export default async function handler(req: Request) {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!process.env.OPENAI_API_KEY) return json({ error: 'Server is missing OPENAI_API_KEY' }, 500);

  try {
    const { systemPrompt, prompt, maxTokens = 800, json: wantJson = false, tier = 'smart' } = await req.json();
    if (!systemPrompt || !prompt) return json({ error: 'Missing systemPrompt or prompt' }, 400);
    if (String(systemPrompt).length + String(prompt).length > 120_000) return json({ error: 'Prompt too large' }, 413);

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: tier === 'fast' ? MODELS.fast : MODELS.smart,
      max_completion_tokens: Math.min(Number(maxTokens) || 800, 4000),
      ...(wantJson ? { response_format: { type: 'json_object' as const } } : {}),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
    });

    return json({ content: completion.choices[0]?.message?.content?.trim() || '' });
  } catch (error: unknown) {
    console.error('OpenAI API error:', error);
    return json({ error: error instanceof Error ? error.message : 'Failed to generate AI response' }, 500);
  }
}
