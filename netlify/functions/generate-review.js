const fallback = (input) => ({
  headline: `The year ${input.name || 'you'} kept showing up`,
  summary: `2026 was a year of deliberate progress. You turned ideas into visible work, learned in public, and kept moving when the path was not obvious.`,
  personality: 'The Quiet Builder',
  personalityReason: 'You chose progress over perfect timing and made the invisible work count.',
  achievements: [input.built || 'You made meaningful progress', input.proud || 'You gave yourself credit for the work', input.learned || 'You kept learning by doing'],
  skills: ['Turning ideas into action', 'Staying curious under pressure', 'Making progress visible'],
  lesson: input.challenge || 'Consistency can be a strategy, not just a personality trait.',
  focus: input.focus || 'Protect time for the work that compounds.',
  priorities: [
    { title: input.focus || 'Protect time for the work that compounds.', step: 'Choose one small action and put it on the calendar.' },
    { title: input.learned || 'Keep learning by doing.', step: 'Share an early version with one real person.' },
    { title: 'Make progress visible.', step: 'Write down the next proof point before the week begins.' },
  ],
  shareCaption: `The year ${input.name || 'I'} chose progress over perfect timing.`,
});

export default async (request) => {
  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  let input = {};
  try {
    input = await request.json();
    const baseUrl = process.env.OPENAI_BASE_URL;
    const apiKey = process.env.OPENAI_API_KEY;
    if (!baseUrl || !apiKey) return Response.json({ ...fallback(input), source: 'preview' });

    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.NETLIFY_AI_MODEL || 'gpt-4o-mini',
        temperature: 0.8,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'You are the warm, specific editorial voice of BuildWrapped. Return only valid JSON with keys headline, summary, personality, personalityReason, achievements (array of 3 strings), skills (array of 4 short strings), lesson, focus, priorities (array of exactly 3 objects with title and step), and shareCaption. Honor the selected tone (Reflective, Bold, Playful, or Professional). Keep it encouraging but not generic. Do not invent specific facts not present in the user input.' },
          { role: 'user', content: JSON.stringify({ instruction: 'Turn these reflections into a concise, memorable 2026 year-in-review story for a builder, then create a practical three-part 2027 action plan with a first step for each priority. Use their own details and keep each string easy to display in a card.', reflection: input }) },
        ],
      }),
    });
    if (!response.ok) throw new Error(`AI Gateway returned ${response.status}`);
    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content;
    const review = JSON.parse(content);
    return Response.json({ ...review, source: 'ai-gateway' });
  } catch (error) {
    console.error('BuildWrapped generation failed:', error);
    return Response.json({ ...fallback(input), source: 'preview' });
  }
};
