import { useEffect, useRef } from 'react';
import type { ConversationTurn } from '../hooks/useConversation';

interface ConversationTranscriptProps {
  turns: ConversationTurn[];
}

export function ConversationTranscript({ turns }: ConversationTranscriptProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns]);

  return (
    <div
      role="log"
      aria-live="polite"
      className="flex-1 overflow-y-auto px-5 py-5 space-y-3 bg-[var(--bg-base)]/40"
    >
      {turns.length === 0 ? (
        <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center px-4">
          <img
            src="/images/voice-wave-art.png"
            alt="Voice to invoice illustration"
            className="h-28 w-28 object-contain mb-3 opacity-95"
          />
          <p className="font-editorial text-2xl text-[var(--text-primary)]">
            बोलिए, क्या invoice बनाना है?
          </p>
          <p className="mt-1.5 max-w-md text-xs text-[var(--text-secondary)]">
            Example: &ldquo;Gupta Enterprises ke liye paanch ceiling fan ka invoice bana do&rdquo;
          </p>
        </div>
      ) : (
        turns.map((turn) => {
          if (turn.role === 'system') {
            return (
              <div
                key={turn.id}
                className="animate-fade-slide-up text-center text-[11px] text-[var(--text-muted)] py-1"
              >
                {turn.text}
              </div>
            );
          }

          const isUser = turn.role === 'user';
          return (
            <div
              key={turn.id}
              className={`animate-fade-slide-up flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-[var(--radius-md)] px-4 py-2.5 text-sm leading-relaxed border ${
                  isUser
                    ? 'bg-[var(--bg-card)] border-[var(--border-strong)] border-l-2 border-l-[var(--brand)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--text-primary)]'
                }`}
              >
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {isUser ? 'You' : 'BoloHisaab'}
                </div>
                <p>{turn.text}</p>
              </div>
            </div>
          );
        })
      )}
      <div ref={bottomRef} />
    </div>
  );
}
