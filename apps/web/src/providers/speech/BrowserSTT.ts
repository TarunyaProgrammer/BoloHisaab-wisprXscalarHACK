import type { SpeechToTextProvider } from './types';

type OnResultCallback = (transcript: string, isFinal: boolean) => void;
type OnErrorCallback = (err: string) => void;

// Extend Window to include webkit prefix
declare global {
  interface Window {
    SpeechRecognition?: typeof SpeechRecognition;
    webkitSpeechRecognition?: typeof SpeechRecognition;
  }
}

export class BrowserSTT implements SpeechToTextProvider {
  private recognition: SpeechRecognition | null = null;
  private readonly SRClass: typeof SpeechRecognition | undefined;

  constructor() {
    this.SRClass =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;
  }

  isSupported(): boolean {
    return this.SRClass !== undefined;
  }

  start(onResult: OnResultCallback, onError?: OnErrorCallback): void {
    if (!this.SRClass) {
      onError?.('SpeechRecognition is not supported in this browser.');
      return;
    }

    // Destroy any existing instance first
    this.destroy();

    const recognition = new this.SRClass();
    this.recognition = recognition;

    recognition.lang = 'hi-IN';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = '';
      let isFinal = false;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          isFinal = true;
        }
      }

      onResult(transcript.trim(), isFinal);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      onError?.(event.error);
    };

    recognition.onend = () => {
      // Recognition ended — if no final result was received yet, that's fine.
      // The caller controls re-starts.
    };

    try {
      recognition.start();
    } catch (err) {
      onError?.(String(err));
    }
  }

  stop(): void {
    try {
      this.recognition?.stop();
    } catch {
      // ignore
    }
  }

  destroy(): void {
    try {
      this.recognition?.abort();
    } catch {
      // ignore
    }
    this.recognition = null;
  }
}
