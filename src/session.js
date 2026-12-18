import { config } from './config.js';
import { createAuthToken, createInteraction } from './gemini.js';

export async function createSession() {
  const { id } = await createInteraction(config.interaction);
  const { auth_token } = await createAuthToken(id);
  return { interactionId: id, authToken: auth_token };
}
