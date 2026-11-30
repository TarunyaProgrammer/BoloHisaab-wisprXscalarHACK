import type { ConversationState } from '@shared/index';
import { IconCheck, IconMic, IconVolume } from './Icons';

interface MicButtonProps {
  state: ConversationState;
  isSpeaking?: boolean;
  onPress: () => void;
}

export function MicButton({ state, isSpeaking = false, onPress }: MicButtonProps) {
  const effectiveState = isSpeaking ? 'SPEAKING' : state;

  const isDisabled =
    effectiveState === 'PROCESSING' ||
    effectiveState === 'SAVING' ||
    effectiveState === 'SPEAKING';

  const config: Record<
    string,
    { bg: string; ringClass: string; label: string; aria: string }
  > = {
    IDLE: {
      bg: 'var(--mic-idle)',
      ringClass: '',
      label: 'Tap to speak in Hindi or Hinglish',
      aria: 'Start voice input',
    },
    LISTENING: {
      bg: 'var(--mic-listening)',
      ringClass: 'mic-listening',
      label: 'Listening... tap to stop',
      aria: 'Listening, tap to stop',
    },
    PROCESSING: {
      bg: 'var(--mic-processing)',
      ringClass: '',
      label: 'Understanding your request...',
      aria: 'Processing speech',
    },
    AWAITING_CLARIFICATION: {
      bg: 'var(--brand)',
      ringClass: '',
      label: 'Tap to reply',
      aria: 'Tap to answer clarification',
    },
    READY_FOR_CONFIRMATION: {
      bg: 'var(--success)',
      ringClass: '',
      label: 'Say "Confirm" or tap button on right',
      aria: 'Speak to confirm invoice',
    },
    SAVING: {
      bg: 'var(--mic-processing)',
      ringClass: '',
      label: 'Finalizing tax invoice...',
      aria: 'Saving invoice',
    },
    SPEAKING: {
      bg: 'var(--mic-speaking)',
      ringClass: 'mic-speaking',
      label: 'Speaking response...',
      aria: 'Speaking response',
    },
    INVOICE_CREATED: {
      bg: 'var(--success)',
      ringClass: '',
      label: 'Invoice created. Tap for another',
      aria: 'Invoice created, tap to start another',
    },
    ERROR: {
      bg: 'var(--pastel-red-text)',
      ringClass: '',
      label: 'Could not catch that. Tap to retry',
      aria: 'Error, tap to speak again',
    },
  };

  const current = config[effectiveState] ?? config.IDLE;

  return (
    <div className="flex flex-col items-center gap-2.5 select-none">
      <div className={`relative flex items-center justify-center rounded-full ${current.ringClass}`}>
        <button
          type="button"
          onClick={onPress}
          disabled={isDisabled}
          aria-label={current.aria}
          style={{ backgroundColor: current.bg }}
          className="relative flex h-16 w-16 items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-[1.04] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-80 focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-2 focus:ring-offset-[var(--bg-card)]"
        >
          {effectiveState === 'PROCESSING' || effectiveState === 'SAVING' ? (
            <svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-90"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
              />
            </svg>
          ) : effectiveState === 'SPEAKING' ? (
            <IconVolume className="h-6 w-6" />
          ) : effectiveState === 'INVOICE_CREATED' || effectiveState === 'READY_FOR_CONFIRMATION' ? (
            <IconCheck className="h-6 w-6" />
          ) : (
            <IconMic className="h-6 w-6" />
          )}
        </button>
      </div>
      <span className="text-xs font-medium text-[var(--text-secondary)]">
        {current.label}
      </span>
    </div>
  );
}
