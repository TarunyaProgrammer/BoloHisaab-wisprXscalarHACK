import type { TextToSpeechProvider } from './types';

export class BrowserTTS implements TextToSpeechProvider {
  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  speak(text: string, lang = 'hi-IN'): Promise<void> {
    return new Promise((resolve, reject) => {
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

      utterance.onend = () => resolve();
      utterance.onerror = (event) => reject(new Error(event.error));

      // Chrome bug workaround: voices may not be loaded yet
      const trySpeak = () => {
        const voices = window.speechSynthesis.getVoices();
        const hindiVoice = voices.find(
          (v) => v.lang === 'hi-IN' || v.lang.startsWith('hi'),
        );
        if (hindiVoice) {
          utterance.voice = hindiVoice;
        }
        window.speechSynthesis.speak(utterance);
      };

      if (window.speechSynthesis.getVoices().length > 0) {
        trySpeak();
      } else {
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.onvoiceschanged = null;
          trySpeak();
        };
        // Fallback: speak without preferred voice after short delay
        setTimeout(() => {
          if (!utterance.voice) {
            window.speechSynthesis.speak(utterance);
          }
        }, 500);
      }
    });
  }

  cancel(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }
}
