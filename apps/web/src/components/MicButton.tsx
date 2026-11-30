import type { ConversationState } from '@shared/index';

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
      label: 'बोलें',
      aria: 'माइक दबाकर बोलें',
    },
    LISTENING: {
      bg: 'var(--mic-listening)',
      ringClass: 'mic-listening',
      label: 'सुन रहे हैं...',
      aria: 'सुन रहे हैं, रोकने के लिए दबाएं',
    },
    PROCESSING: {
      bg: 'var(--mic-processing)',
      ringClass: 'mic-processing-ring',
      label: 'समझ रहे हैं...',
      aria: 'समझ रहे हैं',
    },
    AWAITING_CLARIFICATION: {
      bg: 'var(--brand)',
      ringClass: '',
      label: 'जवाब दें',
      aria: 'जवाब देने के लिए बोलें',
    },
    READY_FOR_CONFIRMATION: {
      bg: 'var(--success)',
      ringClass: '',
      label: 'Confirm?',
      aria: 'Confirm बोलने के लिए दबाएं',
    },
    SAVING: {
      bg: 'var(--mic-processing)',
      ringClass: 'mic-processing-ring',
      label: 'सेव हो रहा है...',
      aria: 'सेव हो रहा है',
    },
    SPEAKING: {
      bg: 'var(--mic-speaking)',
      ringClass: 'mic-speaking',
      label: 'बोल रहे हैं...',
      aria: 'जवाब दे रहे हैं',
    },
    INVOICE_CREATED: {
      bg: 'var(--success)',
      ringClass: '',
      label: 'Done! नया बोलें',
      aria: 'Invoice बन गया, नया बनाने के लिए दबाएं',
    },
    ERROR: {
      bg: 'var(--error)',
      ringClass: '',
      label: 'दोबारा बोलें',
      aria: 'त्रुटि, दोबारा बोलें',
    },
  };

  const current = config[effectiveState] ?? config.IDLE;

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <div className={`relative flex items-center justify-center rounded-full ${current.ringClass}`}>
        <button
          type="button"
          onClick={onPress}
          disabled={isDisabled}
          aria-label={current.aria}
          style={{ backgroundColor: current.bg }}
          className="relative flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition-all duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-80 focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-2 focus:ring-offset-[var(--bg-base)]"
        >
          {effectiveState === 'PROCESSING' || effectiveState === 'SAVING' ? (
            <svg className="h-8 w-8 animate-spin" viewBox="0 0 24 24" fill="none">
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
            <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M15.54 8.46a5 5 0 010 7.07" strokeLinecap="round" />
              <path d="M19.07 4.93a10 10 0 010 14.14" strokeLinecap="round" />
            </svg>
          ) : effectiveState === 'INVOICE_CREATED' || effectiveState === 'READY_FOR_CONFIRMATION' ? (
            <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 10a7 7 0 0014 0" strokeLinecap="round" />
              <path d="M12 19v3M8 22h8" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>
      <span className="text-sm font-medium text-[var(--text-secondary)]">{current.label}</span>
    </div>
  );
}
