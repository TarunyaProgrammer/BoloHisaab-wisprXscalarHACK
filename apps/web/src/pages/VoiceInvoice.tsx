import { useState } from 'react';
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
    sttSupported,
    startListening,
    stopListening,
    confirmInvoice,
    cancelInvoice,
    submitText,
  } = useConversation();

  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);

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

  return (
    <div className="flex h-full min-h-[calc(100vh-2rem)] flex-col lg:flex-row gap-6 p-5 md:p-8 max-w-6xl mx-auto">
      {/* Left column: conversation + mic */}
      <div className="flex flex-1 flex-col editorial-card overflow-hidden min-h-[520px]">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5 bg-[var(--bg-card)]">
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">
              Workspace <span className="mx-1">/</span> Voice Assistant
            </div>
            <h1 className="font-editorial text-2xl text-[var(--text-primary)] mt-0.5">
              Voice Invoice Studio
            </h1>
          </div>
          <ModeIndicator mode={apiMode} />
        </div>

        <ConversationTranscript turns={turns} />

        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-card)] px-5 py-5 flex flex-col items-center gap-4">
          <MicButton
            state={uiState}
            isSpeaking={isSpeaking}
            onPress={handleMicPress}
          />
          {!sttSupported && (
            <p className="rounded-full border border-[var(--pastel-sand-bdr)] bg-[var(--pastel-sand-bg)] px-3 py-1 text-[11px] font-medium text-[var(--pastel-sand-text)]">
              Browser voice input unavailable — use text input below
            </p>
          )}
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
            Your conversation transcript will remain visible, and the current draft for{' '}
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
