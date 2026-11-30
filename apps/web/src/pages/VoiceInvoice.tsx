import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useConversation } from '../hooks/useConversation';
import { MicButton } from '../components/MicButton';
import { ConversationTranscript } from '../components/ConversationTranscript';
import { InvoicePreview } from '../components/InvoicePreview';
import { FallbackTextInput } from '../components/FallbackTextInput';
import { ModeIndicator } from '../components/ModeIndicator';
import { Dialog } from '../components/Dialog';

export function VoiceInvoice() {
  const {
    uiState,
    turns,
    draft,
    isListening,
    isSpeaking,
    apiMode,
    serviceNotice,
    sttSupported,
    startListening,
    stopListening,
    confirmInvoice,
    cancelInvoice,
    submitText,
  } = useConversation();

  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);

  const handleMicPress = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const showPreview =
    draft !== null &&
    (uiState === 'READY_FOR_CONFIRMATION' ||
      uiState === 'SAVING' ||
      uiState === 'INVOICE_CREATED');

  const inputDisabled =
    uiState === 'PROCESSING' || uiState === 'SAVING' || isSpeaking;

  const effectiveState = isSpeaking ? 'SPEAKING' : uiState;

  const statusMeta: Record<string, { dot: string; text: string }> = {
    IDLE: { dot: 'bg-[#16A34A]', text: 'Ready to listen' },
    LISTENING: { dot: 'bg-[#DC2626]', text: 'Listening...' },
    PROCESSING: { dot: 'bg-[#D97706]', text: 'Understanding...' },
    AWAITING_CLARIFICATION: { dot: 'bg-[#2563EB]', text: 'Waiting for reply' },
    READY_FOR_CONFIRMATION: { dot: 'bg-[#16A34A]', text: 'Draft ready' },
    SAVING: { dot: 'bg-[#D97706]', text: 'Saving invoice...' },
    SPEAKING: { dot: 'bg-[#2563EB]', text: 'Speaking...' },
    INVOICE_CREATED: { dot: 'bg-[#16A34A]', text: 'Invoice confirmed' },
    ERROR: { dot: 'bg-[#DC2626]', text: 'Try again' },
  };

  const currentStatus = statusMeta[effectiveState] ?? statusMeta.IDLE;
  const lastUserTurn = [...turns].reverse().find((t) => t.role === 'user');
  const lastAssistantTurn = [...turns].reverse().find((t) => t.role === 'assistant');

  const headline =
    effectiveState === 'LISTENING'
      ? lastUserTurn?.text || 'Listening to you'
      : lastAssistantTurn?.text ||
        lastUserTurn?.text ||
        'Create an Invoice';

  const subline =
    effectiveState === 'LISTENING'
      ? 'Speak customer name and items'
      : effectiveState === 'PROCESSING'
        ? 'Extracting customer & quantities'
        : lastUserTurn && lastAssistantTurn
          ? `You said: "${lastUserTurn.text}"`
          : 'Gupta Enterprises ke liye paanch ceiling fan';

  return (
    <div className="flex h-full min-h-[calc(100vh-2rem)] flex-col lg:flex-row gap-6 p-5 md:p-8 max-w-6xl mx-auto">
      {/* Left column: Serene Centered Voice Stage (matching reference layout) */}
      <div className="flex flex-1 flex-col justify-between editorial-card overflow-hidden min-h-[580px] bg-[var(--bg-card)]">
        {/* Top Bar: Back | • Status... | Mode + Transcript */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-hairline)]">
          <Link
            to="/dashboard"
            aria-label="Back to Dashboard"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-base)] text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)] active:scale-95"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>

          <div className="inline-flex items-center text-xs font-medium text-[var(--text-primary)]">
            <span>{currentStatus.text}</span>
          </div>

          <div className="flex items-center gap-2">
            <ModeIndicator mode={apiMode} notice={serviceNotice} />
            <button
              type="button"
              onClick={() => setTranscriptOpen(true)}
              aria-label="Open conversation transcript"
              title="View full transcript"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-base)] text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:scale-95"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="6" cy="12" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="18" cy="12" r="1.5" />
              </svg>
            </button>
          </div>
        </div>

        {/* Center Stage: Live Phrase + Animated Orb + Floating Pill Dock */}
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-6 text-center">
          <div className="max-w-md space-y-2 mb-4">
            <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] leading-tight">
              {headline}
            </h1>
            <div className="flex items-center justify-center gap-2 text-sm text-[var(--text-secondary)]">
              <span>{subline}</span>
            </div>
          </div>

          <MicButton
            state={uiState}
            isSpeaking={isSpeaking}
            onPress={handleMicPress}
            hasDraft={draft !== null}
            onDiscard={() => {
              if (draft) {
                setDiscardDialogOpen(true);
              } else {
                cancelInvoice();
              }
            }}
            onReset={cancelInvoice}
          />
        </div>

        {/* Bottom Text Fallback Bar */}
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-base)]/60 px-5 py-3.5 space-y-2">
          <p className="text-center text-[10px] text-[var(--text-muted)]">
            Start with the mic for a hands-free conversation. It listens again after each reply; tap the mic to stop.
          </p>
          {!sttSupported && (
            <p className="text-center text-[11px] font-medium text-[var(--pastel-sand-text)]">
              Browser voice input unavailable — type your request below
            </p>
          )}
          <div className="space-y-1.5">
            <p className="text-[10px] font-medium text-[var(--text-muted)]">Try asking:</p>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {[
                'What can you do?',
                'Create a new invoice',
                'Show invoice history',
                'Gupta Enterprises ke liye 5 fan ka invoice banao',
                'गुप्ता के लिए पाँच पंखे का इनवॉइस बनाओ',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={inputDisabled}
                  onClick={() => submitText(prompt)}
                  className="shrink-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[10px] text-[var(--text-secondary)] transition hover:border-[var(--brand)] hover:text-[var(--text-primary)] disabled:opacity-40"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
          <FallbackTextInput onSubmit={submitText} disabled={inputDisabled} />
        </div>
      </div>

      {/* Right column: live invoice preview */}
      <div className="w-full lg:w-[400px] shrink-0">
        {showPreview && draft ? (
          <InvoicePreview
            draft={draft}
            onConfirm={confirmInvoice}
            onCancel={() => setDiscardDialogOpen(true)}
            isSaving={uiState === 'SAVING'}
          />
        ) : (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/60 p-8 text-center">
            <img
              src="/images/empty-ledger.png"
              alt="Invoice preview placeholder"
              className="h-24 w-24 object-contain mb-3 opacity-85"
            />
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Live Invoice Preview
            </h2>
            <p className="mt-1.5 max-w-xs text-xs text-[var(--text-secondary)]">
              Mention a customer and items to see the itemized GST draft appear here in real time.
            </p>
          </div>
        )}
      </div>

      {/* Animated Conversation Transcript Dialog */}
      <Dialog
        open={transcriptOpen}
        onClose={() => setTranscriptOpen(false)}
        title="Conversation Transcript"
        subtitle="Full voice & text history for this session"
        maxWidth="max-w-lg"
      >
        <div className="h-80 flex flex-col rounded-[var(--radius-md)] border border-[var(--border-hairline)] overflow-hidden">
          <ConversationTranscript turns={turns} />
        </div>
      </Dialog>

      {/* Animated Discard Confirmation Dialog */}
      <Dialog
        open={discardDialogOpen}
        onClose={() => setDiscardDialogOpen(false)}
        title="Discard draft invoice?"
        subtitle="This will clear the current draft so you can start a fresh one."
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            The current draft for{' '}
            <span className="font-semibold text-[var(--text-primary)]">
              {draft?.customer.name ?? 'this customer'}
            </span>{' '}
            will be discarded.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setDiscardDialogOpen(false)}
              className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:scale-[0.98]"
            >
              Keep Draft
            </button>
            <button
              type="button"
              onClick={() => {
                setDiscardDialogOpen(false);
                cancelInvoice();
              }}
              className="rounded-[var(--radius-sm)] bg-[var(--pastel-red-text)] px-3.5 py-2 text-xs font-medium text-white transition hover:opacity-90 active:scale-[0.98]"
            >
              Discard Draft
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
