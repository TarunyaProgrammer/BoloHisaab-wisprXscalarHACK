export interface SpeechToTextProvider {
  isSupported(): boolean;
  start(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError?: (err: string) => void,
    lang?: string,
  ): void;
  stop(): void;
  destroy(): void;
}

export interface TextToSpeechProvider {
  speak(text: string, lang?: string): Promise<void>;
  cancel(): void;
  isSupported(): boolean;
}
