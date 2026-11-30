export type { SpeechToTextProvider, TextToSpeechProvider } from './types';
export { BrowserSTT } from './BrowserSTT';
export { BrowserTTS } from './BrowserTTS';

import { BrowserSTT } from './BrowserSTT';
import { BrowserTTS } from './BrowserTTS';
import type { SpeechToTextProvider, TextToSpeechProvider } from './types';

export function createSTTProvider(): SpeechToTextProvider {
  return new BrowserSTT();
}

export function createTTSProvider(): TextToSpeechProvider {
  return new BrowserTTS();
}
