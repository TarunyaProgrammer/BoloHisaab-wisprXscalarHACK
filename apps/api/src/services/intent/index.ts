import { GeminiIntentService } from './gemini.service.ts';
import { MockIntentService } from './mock.service.ts';
import type { IntentService } from './types.ts';

export function createIntentService(): IntentService {
  if (process.env.GEMINI_API_KEY) {
    return new GeminiIntentService(process.env.GEMINI_API_KEY);
  }
  console.warn('[intent] GEMINI_API_KEY not set — running in mock mode');
  return new MockIntentService();
}

export type { IntentService } from './types.ts';
export { GeminiIntentService } from './gemini.service.ts';
export { MockIntentService } from './mock.service.ts';
