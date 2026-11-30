// Re-export shared types from the monorepo shared package
export type {
  ParsedIntent,
  ConversationContext,
  IntentType,
} from '../../../../packages/shared/src/index.ts';

import type { ParsedIntent, ConversationContext } from '../../../../packages/shared/src/index.ts';

export interface IntentService {
  interpret(text: string, context: ConversationContext): Promise<ParsedIntent>;
  readonly mode: 'gemini' | 'mock';
}
