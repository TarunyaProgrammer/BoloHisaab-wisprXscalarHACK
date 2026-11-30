import type { ConversationState } from '@shared/index';
import { IconCheck, IconClose, IconMic, IconRefresh } from './Icons';

interface MicButtonProps {
  state: ConversationState;
  isSpeaking?: boolean;
  onPress: () => void;
  onDiscard?: () => void;
  onReset?: () => void;
  hasDraft?: boolean;
}

export function MicButton({
  state,
  isSpeaking = false,
  onPress,
  onDiscard,
  onReset,
  hasDraft = false,
}: MicButtonProps) {
  const effectiveState = isSpeaking ? 'SPEAKING' : state;

  const isDisabled =
    effectiveState === 'PROCESSING' ||
    effectiveState === 'SAVING' ||
    effectiveState === 'SPEAKING';

  const isActiveWave =
    effectiveState === 'LISTENING' ||
    effectiveState === 'SPEAKING' ||
    effectiveState === 'PROCESSING' ||
    effectiveState === 'SAVING';

  const orbTheme: Record<
    string,
    {
      orbGradient: string;
      meshGradient: string;
      ringBorder: string;
      ringClass: string;
      aria: string;
    }
  > = {
    IDLE: {
      orbGradient: 'radial-gradient(circle at 32% 28%, #60A5FA 0%, #2563EB 55%, #1D4ED8 100%)',
      meshGradient:
        'radial-gradient(circle at 50% 45%, rgba(37, 99, 235, 0.34) 0%, rgba(147, 197, 253, 0.38) 38%, rgba(251, 243, 219, 0.30) 68%, transparent 82%)',
      ringBorder: 'rgba(37, 99, 235, 0.22)',
      ringClass: '',
      aria: 'Start voice input',
    },
    LISTENING: {
      orbGradient: 'radial-gradient(circle at 32% 28%, #F87171 0%, #DC2626 55%, #991B1B 100%)',
      meshGradient:
        'radial-gradient(circle at 50% 45%, rgba(220, 38, 38, 0.36) 0%, rgba(251, 146, 60, 0.30) 42%, rgba(254, 226, 226, 0.28) 70%, transparent 84%)',
      ringBorder: 'rgba(220, 38, 38, 0.28)',
      ringClass: 'mic-listening',
      aria: 'Listening, tap to stop',
    },
    PROCESSING: {
      orbGradient: 'radial-gradient(circle at 32% 28%, #FBBF24 0%, #D97706 58%, #92400E 100%)',
      meshGradient:
        'radial-gradient(circle at 50% 45%, rgba(217, 119, 6, 0.34) 0%, rgba(251, 243, 219, 0.45) 45%, transparent 82%)',
      ringBorder: 'rgba(217, 119, 6, 0.26)',
      ringClass: '',
      aria: 'Processing speech',
    },
    AWAITING_CLARIFICATION: {
      orbGradient: 'radial-gradient(circle at 32% 28%, #60A5FA 0%, #2563EB 55%, #1E40AF 100%)',
      meshGradient:
        'radial-gradient(circle at 50% 45%, rgba(37, 99, 235, 0.38) 0%, rgba(225, 243, 254, 0.48) 45%, transparent 82%)',
      ringBorder: 'rgba(37, 99, 235, 0.26)',
      ringClass: 'mic-speaking',
      aria: 'Tap to reply',
    },
    READY_FOR_CONFIRMATION: {
      orbGradient: 'radial-gradient(circle at 32% 28%, #34D399 0%, #16A34A 58%, #166534 100%)',
      meshGradient:
        'radial-gradient(circle at 50% 45%, rgba(22, 163, 74, 0.30) 0%, rgba(237, 243, 236, 0.55) 46%, transparent 82%)',
      ringBorder: 'rgba(22, 163, 74, 0.24)',
      ringClass: '',
      aria: 'Tap to confirm by voice',
    },
    SAVING: {
      orbGradient: 'radial-gradient(circle at 32% 28%, #FBBF24 0%, #D97706 58%, #92400E 100%)',
      meshGradient:
        'radial-gradient(circle at 50% 45%, rgba(217, 119, 6, 0.32) 0%, rgba(251, 243, 219, 0.45) 45%, transparent 82%)',
      ringBorder: 'rgba(217, 119, 6, 0.24)',
      ringClass: '',
      aria: 'Saving invoice',
    },
    SPEAKING: {
      orbGradient: 'radial-gradient(circle at 32% 28%, #60A5FA 0%, #2563EB 55%, #1E40AF 100%)',
      meshGradient:
        'radial-gradient(circle at 50% 45%, rgba(37, 99, 235, 0.40) 0%, rgba(191, 219, 254, 0.42) 45%, transparent 82%)',
      ringBorder: 'rgba(37, 99, 235, 0.28)',
      ringClass: 'mic-speaking',
      aria: 'Speaking response',
    },
    INVOICE_CREATED: {
      orbGradient: 'radial-gradient(circle at 32% 28%, #34D399 0%, #16A34A 58%, #166534 100%)',
      meshGradient:
        'radial-gradient(circle at 50% 45%, rgba(22, 163, 74, 0.32) 0%, rgba(237, 243, 236, 0.55) 48%, transparent 82%)',
      ringBorder: 'rgba(22, 163, 74, 0.24)',
      ringClass: '',
      aria: 'Invoice created, tap to start another',
    },
    ERROR: {
      orbGradient: 'radial-gradient(circle at 32% 28%, #F87171 0%, #B91C1C 60%, #7F1D1D 100%)',
      meshGradient:
        'radial-gradient(circle at 50% 45%, rgba(185, 28, 28, 0.32) 0%, rgba(253, 235, 236, 0.48) 45%, transparent 82%)',
      ringBorder: 'rgba(185, 28, 28, 0.24)',
      ringClass: '',
      aria: 'Error, tap to speak again',
    },
  };

  const theme = orbTheme[effectiveState] ?? orbTheme.IDLE;

  const waveHeights = [14, 26, 42, 28, 16];
  const waveDelays = ['0ms', '130ms', '260ms', '170ms', '70ms'];

  return (
    <div className="flex flex-col items-center gap-7 select-none w-full">
      {/* Centerpiece Ambient Voice Orb with Multi-Layer Mesh Gradient */}
      <div className="relative flex items-center justify-center py-8 px-12">
        {/* Large soft atmospheric gradient backdrop */}
        <div
          aria-hidden="true"
          style={{ background: theme.meshGradient }}
          className={`pointer-events-none absolute -inset-12 rounded-full blur-2xl transition-all duration-700 ${
            isActiveWave ? 'scale-110 opacity-100' : 'scale-100 opacity-90'
          }`}
        />

        {/* Subtle outer concentric halo ring */}
        <div
          aria-hidden="true"
          style={{ borderColor: theme.ringBorder }}
          className={`pointer-events-none absolute h-48 w-48 rounded-full border transition-transform duration-500 ${
            isActiveWave ? 'scale-105 opacity-100' : 'scale-95 opacity-70'
          }`}
        />

        <button
          type="button"
          onClick={onPress}
          disabled={isDisabled}
          aria-label={theme.aria}
          style={{ background: theme.orbGradient }}
          className={`relative z-10 flex h-36 w-36 items-center justify-center rounded-full border border-white/60 text-white shadow-[0_18px_48px_rgba(37,99,235,0.22),inset_0_2px_8px_rgba(255,255,255,0.35)] transition-all duration-300 hover:scale-[1.04] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-4 focus:ring-offset-[var(--bg-card)] ${theme.ringClass}`}
        >
          {effectiveState === 'INVOICE_CREATED' ? (
            <IconCheck className="h-12 w-12 drop-shadow-sm" />
          ) : (
            <div className="flex items-center justify-center gap-1.5 h-12" aria-hidden="true">
              {waveHeights.map((h, i) => (
                <span
                  key={i}
                  style={{
                    height: `${h}px`,
                    animationDelay: waveDelays[i],
                  }}
                  className={`w-1.5 rounded-full bg-white/95 shadow-sm transition-all ${
                    isActiveWave ? 'voice-wave-bar' : 'opacity-90'
                  }`}
                />
              ))}
            </div>
          )}
        </button>
      </div>

      {/* Floating 3-Action Pill Dock (Discard | Mic | Reset) */}
      <div className="relative z-10 inline-flex items-center gap-3 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)]/95 backdrop-blur-sm px-2.5 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
        <button
          type="button"
          onClick={onDiscard}
          disabled={!onDiscard || (!hasDraft && effectiveState === 'IDLE')}
          aria-label="Discard draft"
          title="Discard draft"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:bg-[var(--pastel-red-bg)] hover:text-[var(--pastel-red-text)] active:scale-95 disabled:opacity-35 disabled:pointer-events-none"
        >
          <IconClose className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onPress}
          disabled={isDisabled}
          aria-label={theme.aria}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--ink-solid)] text-white transition hover:bg-[var(--ink-hover)] active:scale-95 disabled:opacity-50"
        >
          {effectiveState === 'LISTENING' ? (
            <span className="h-3.5 w-3.5 rounded-[3px] bg-white" />
          ) : (
            <IconMic className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={!onReset}
          aria-label="Reset session"
          title="New voice session"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:bg-[var(--bg-base)] hover:text-[var(--text-primary)] active:scale-95 disabled:opacity-35 disabled:pointer-events-none"
        >
          <IconRefresh className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
