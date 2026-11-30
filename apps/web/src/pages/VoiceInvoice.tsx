import { useConversation } from '../hooks/useConversation';
import { MicButton } from '../components/MicButton';
import { ConversationTranscript } from '../components/ConversationTranscript';
import { InvoicePreview } from '../components/InvoicePreview';
import { FallbackTextInput } from '../components/FallbackTextInput';
import { ModeIndicator } from '../components/ModeIndicator';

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
    <div className="flex h-full flex-col lg:flex-row gap-6 p-4 md:p-6">
      {/* Left column: conversation + mic */}
      <div className="flex flex-1 flex-col rounded-[var(--radius-lg)] bg-[var(--bg-elevated)] border border-white/10 overflow-hidden min-h-[480px]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <h1 className="text-base font-semibold text-[var(--text-primary)]">
              Voice Invoice Assistant
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Hindi या Hinglish में बोलें
            </p>
          </div>
          <ModeIndicator mode={apiMode} />
        </div>

        <ConversationTranscript turns={turns} />

        <div className="border-t border-white/10 bg-[var(--bg-base)]/40 px-4 py-5 flex flex-col items-center gap-4">
          <MicButton
            state={uiState}
            isSpeaking={isSpeaking}
            onPress={handleMicPress}
          />
          {!sttSupported && (
            <p className="text-xs text-[var(--warning)]">
              Browser voice input unavailable — use text input below
            </p>
          )}
          <FallbackTextInput onSubmit={submitText} disabled={inputDisabled} />
        </div>
      </div>

      {/* Right column: live invoice preview */}
      <div className="w-full lg:w-[420px] shrink-0">
        {showPreview && draft ? (
          <InvoicePreview
            draft={draft}
            onConfirm={confirmInvoice}
            onCancel={cancelInvoice}
            isSaving={uiState === 'SAVING'}
          />
        ) : (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-white/10 bg-[var(--bg-elevated)]/40 p-6 text-center">
            <div className="mb-3 text-3xl">🧾</div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Invoice Preview
            </h2>
            <p className="mt-1 max-w-xs text-xs text-[var(--text-secondary)]">
              जब आप customer और product बोलेंगे, तो आपका tax invoice draft यहाँ दिखेगा।
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
