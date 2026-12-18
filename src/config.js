function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env ${name}`);
  return value;
}

export const config = {
  host: process.env.HOST ?? 'localhost',
  port: Number(process.env.PORT ?? 3000),
  apiKey: required('GEMINI_API_KEY'),
  interaction: {
    model: 'gemini-live-duplex-1',
    store: false,
    system_instruction: process.env.SYSTEM_INSTRUCTION ?? 'You are a helpful, concise voice assistant.',
    generation_config: {
      thinking_level: 'low',
      speech_config: [{ voice: process.env.GEMINI_VOICE ?? 'Fola', language: 'en-US' }],
    },
  },
};
