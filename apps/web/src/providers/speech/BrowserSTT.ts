import type { SpeechToTextProvider } from './types';

type OnResultCallback = (transcript: string, isFinal: boolean) => void;
type OnErrorCallback = (err: string) => void;

function friendlySpeechError(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone access is blocked. Allow microphone access in your browser settings and try again.';
    case 'no-speech':
      return 'No speech was detected. Move closer to the microphone and try again.';
    case 'audio-capture':
      return 'No microphone is available. Connect or enable a microphone and try again.';
    case 'network':
      return 'The browser speech-recognition service could not connect. Check your internet connection.';
    case 'language-not-supported':
      return 'This browser does not support the selected recognition language. Choose another voice language in Settings.';
    case 'aborted':
      return 'Speech recognition stopped.';
    default:
      return `Speech recognition failed (${code}). Try again or use the text box.`;
  }
}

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
  private stoppingByRequest = false;

  constructor() {
    this.SRClass =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;
  }

  isSupported(): boolean {
    return this.SRClass !== undefined;
  }

  start(onResult: OnResultCallback, onError?: OnErrorCallback, lang = 'hi-IN'): void {
    if (!this.SRClass) {
      onError?.('SpeechRecognition is not supported in this browser.');
      return;
    }

    // Destroy any existing instance first
    this.destroy();

    const recognition = new this.SRClass();
    this.recognition = recognition;
    this.stoppingByRequest = false;
    let receivedFinalResult = false;
    let reportedError = false;

    recognition.lang = lang;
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

      if (isFinal && transcript.trim()) receivedFinalResult = true;
      onResult(transcript.trim(), isFinal);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      reportedError = true;
      onError?.(friendlySpeechError(event.error));
    };

    recognition.onend = () => {
      // Chrome may end normally without returning a final result. Surface this
      // so the conversation UI does not remain stuck in LISTENING.
      if (!receivedFinalResult && !reportedError && !this.stoppingByRequest) {
        onError?.('No speech detected. Please try again.');
      }
    };

    try {
      recognition.start();
    } catch (err) {
      reportedError = true;
      onError?.(String(err));
    }
  }

  stop(): void {
    this.stoppingByRequest = true;
    try {
      this.recognition?.stop();
    } catch {
      // ignore
    }
  }

  destroy(): void {
    this.stoppingByRequest = true;
    try {
      this.recognition?.abort();
    } catch {
      // ignore
    }
    this.recognition = null;
  }
}
