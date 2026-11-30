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
      className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
    >
      {turns.length === 0 ? (
        <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center px-4">
          <div className="mb-3 rounded-full bg-[var(--bg-card)] p-4 text-[var(--brand)]">
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 10a7 7 0 0014 0" strokeLinecap="round" />
              <path d="M12 19v3M8 22h8" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-base font-medium text-[var(--text-primary)]">
            बोलिए... आपका क्या काम है?
          </p>
          <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
            उदाहरण: &ldquo;Gupta Enterprises ke liye paanch ceiling fan ka invoice bana do&rdquo;
          </p>
        </div>
      ) : (
        turns.map((turn) => {
          if (turn.role === 'system') {
            return (
              <div
                key={turn.id}
                className="animate-fade-slide-up text-center text-xs text-[var(--text-muted)] py-1"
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
                className={`max-w-[82%] rounded-[var(--radius-md)] px-4 py-2.5 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-[var(--bg-card)] border-l-2 border-[var(--brand)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-white/5'
                }`}
              >
                <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  {isUser ? 'आप' : 'BoloHisaab'}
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
