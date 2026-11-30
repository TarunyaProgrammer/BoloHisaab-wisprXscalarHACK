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
      orbBg: string;
      auraBg: string;
      ringClass: string;
      aria: string;
    }
  > = {
    IDLE: {
      orbBg: 'var(--brand)',
      auraBg: 'var(--pastel-blue-bg)',
      ringClass: '',
      aria: 'Start voice input',
    },
    LISTENING: {
      orbBg: 'var(--mic-listening)',
      auraBg: 'var(--pastel-red-bg)',
      ringClass: 'mic-listening',
      aria: 'Listening, tap to stop',
    },
    PROCESSING: {
      orbBg: 'var(--mic-processing)',
      auraBg: 'var(--pastel-sand-bg)',
      ringClass: '',
      aria: 'Processing speech',
    },
    AWAITING_CLARIFICATION: {
      orbBg: 'var(--brand)',
      auraBg: 'var(--pastel-blue-bg)',
      ringClass: 'mic-speaking',
      aria: 'Tap to reply',
    },
    READY_FOR_CONFIRMATION: {
      orbBg: 'var(--success)',
      auraBg: 'var(--pastel-green-bg)',
      ringClass: '',
      aria: 'Tap to confirm by voice',
    },
    SAVING: {
      orbBg: 'var(--mic-processing)',
      auraBg: 'var(--pastel-sand-bg)',
      ringClass: '',
      aria: 'Saving invoice',
    },
    SPEAKING: {
      orbBg: 'var(--mic-speaking)',
      auraBg: 'var(--pastel-blue-bg)',
      ringClass: 'mic-speaking',
      aria: 'Speaking response',
    },
    INVOICE_CREATED: {
      orbBg: 'var(--success)',
      auraBg: 'var(--pastel-green-bg)',
      ringClass: '',
      aria: 'Invoice created, tap to start another',
    },
    ERROR: {
      orbBg: 'var(--pastel-red-text)',
      auraBg: 'var(--pastel-red-bg)',
      ringClass: '',
      aria: 'Error, tap to speak again',
    },
  };

  const theme = orbTheme[effectiveState] ?? orbTheme.IDLE;

  const waveHeights = [14, 24, 38, 26, 16];
  const waveDelays = ['0ms', '140ms', '280ms', '180ms', '80ms'];

  return (
    <div className="flex flex-col items-center gap-7 select-none w-full">
      {/* Centerpiece Ambient Voice Orb */}
      <div className="relative flex items-center justify-center py-4">
        {/* Soft radial pastel aura using defined pastel tokens */}
        <div
          aria-hidden="true"
          style={{ backgroundColor: theme.auraBg }}
          className={`absolute h-52 w-52 rounded-full blur-2xl transition-all duration-500 ${
            isActiveWave ? 'scale-110 opacity-95' : 'scale-95 opacity-75'
          }`}
        />

        <button
          type="button"
          onClick={onPress}
          disabled={isDisabled}
          aria-label={theme.aria}
          style={{ backgroundColor: theme.orbBg }}
          className={`relative z-10 flex h-36 w-36 items-center justify-center rounded-full border border-white/40 text-white shadow-[0_12px_36px_rgba(0,0,0,0.10)] transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-4 focus:ring-offset-[var(--bg-card)] ${theme.ringClass}`}
        >
          {effectiveState === 'INVOICE_CREATED' ? (
            <IconCheck className="h-12 w-12" />
          ) : (
            /* 5-Bar Waveform Equalizer inside the Orb */
            <div className="flex items-center justify-center gap-1.5 h-12" aria-hidden="true">
              {waveHeights.map((h, i) => (
                <span
                  key={i}
                  style={{
                    height: `${h}px`,
                    animationDelay: waveDelays[i],
                  }}
                  className={`w-1.5 rounded-full bg-white/95 transition-all ${
                    isActiveWave ? 'voice-wave-bar' : 'opacity-85'
                  }`}
                />
              ))}
            </div>
          )}
        </button>
      </div>

      {/* Floating 3-Action Pill Dock (Discard | Mic | Reset) */}
      <div className="inline-flex items-center gap-3 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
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
