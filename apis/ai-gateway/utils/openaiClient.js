const OpenAI = require('openai');

const MOCK_MODE = process.env.MOCK_MODE === 'true' || !process.env.OPENAI_API_KEY;

let client = null;
if (!MOCK_MODE) {
  client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

/**
 * Generates a chat completion. In MOCK_MODE (no OPENAI_API_KEY configured),
 * returns a deterministic fake response so the surrounding plumbing
 * (auth, quotas, logging, error handling) can be fully tested for free,
 * without a paid API key. Swap in a real OPENAI_API_KEY in .env to go live.
 */
async function createChatCompletion({ messages, model }) {
  if (MOCK_MODE) {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    const fakeReply = `[MOCK RESPONSE] You said: "${lastUserMsg ? lastUserMsg.content : ''}". This is a simulated completion for testing — plug in a real OPENAI_API_KEY to get live responses.`;
    return {
      id: 'mock-' + Date.now(),
      model: model || 'mock-model',
      content: fakeReply,
      usage: {
        prompt_tokens: messages.reduce((sum, m) => sum + Math.ceil(m.content.length / 4), 0),
        completion_tokens: Math.ceil(fakeReply.length / 4),
      },
    };
  }

  const completion = await client.chat.completions.create({
    model: model || process.env.DEFAULT_MODEL || 'gpt-4o-mini',
    messages,
  });

  return {
    id: completion.id,
    model: completion.model,
    content: completion.choices[0].message.content,
    usage: {
      prompt_tokens: completion.usage.prompt_tokens,
      completion_tokens: completion.usage.completion_tokens,
    },
  };
}

module.exports = { createChatCompletion, MOCK_MODE };
