import type { TextToSpeechProvider } from './types';

export class BrowserTTS implements TextToSpeechProvider {
  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  speak(text: string, lang = 'hi-IN'): Promise<void> {
    return new Promise((resolve, reject) => {
      let settled = false;
      const finish = (error?: Error) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(playbackTimeout);
        if (error) reject(error);
        else resolve();
      };

      if (!this.isSupported()) {
        reject(new Error('SpeechSynthesis is not supported in this browser.'));
        return;
      }

      // Cancel any currently playing speech before starting new
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onend = () => finish();
      utterance.onerror = (event) => finish(new Error(event.error));

      const playbackTimeout = window.setTimeout(() => {
        window.speechSynthesis.cancel();
        finish(new Error('Speech playback timed out.'));
      }, Math.max(12_000, text.length * 160));

      // Use the requested locale when available; fall back to the browser's
      // default voice without delaying speech or risking a double utterance.
      const voices = window.speechSynthesis.getVoices();
      const requestedLocale = lang.toLowerCase();
      utterance.voice =
        voices.find((voice) => voice.lang.toLowerCase() === requestedLocale) ??
        voices.find((voice) => voice.lang.toLowerCase().startsWith(requestedLocale.split('-')[0])) ??
        null;
      window.speechSynthesis.speak(utterance);
    });
  }

  cancel(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }
}
