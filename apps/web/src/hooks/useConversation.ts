import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ConversationState, InvoiceDraft, ParsedIntentItem } from '@shared/index';
import { api } from '../api/client';
import { createSTTProvider, createTTSProvider } from '../providers/speech';
import type { SpeechToTextProvider, TextToSpeechProvider } from '../providers/speech';

// ── Types ──────────────────────────────────────────────────────

export interface ConversationTurn {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: Date;
}

export interface ConversationHookReturn {
  uiState: ConversationState;
  turns: ConversationTurn[];
  draft: InvoiceDraft | null;
  isListening: boolean;
  isSpeaking: boolean;
  apiMode: string;
  sttSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  confirmInvoice: () => Promise<void>;
  cancelInvoice: () => void;
  submitText: (text: string) => void;
}

// ── Helpers ────────────────────────────────────────────────────

function nanoid(): string {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
}

function makeTurn(role: ConversationTurn['role'], text: string): ConversationTurn {
  return { id: nanoid(), role, text, timestamp: new Date() };
}

// ── Hook ───────────────────────────────────────────────────────

export function useConversation(): ConversationHookReturn {
  const navigate = useNavigate();

  const [uiState, setUiState] = useState<ConversationState>('IDLE');
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [draft, setDraft] = useState<InvoiceDraft | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [apiMode, setApiMode] = useState<string>('unknown');
  const [sttSupported, setSttSupported] = useState(true);

  // Keep mutable ref to current interim user turn id so we can update it
  const interimTurnId = useRef<string | null>(null);
  const pendingCustomerRef = useRef<string | undefined>(undefined);
  const pendingItemsRef = useRef<ParsedIntentItem[] | undefined>(undefined);

  const sttRef = useRef<SpeechToTextProvider | null>(null);
  const ttsRef = useRef<TextToSpeechProvider | null>(null);

  // Build conversation context from current state
  const buildContext = useCallback(
    () => ({
      state: uiState,
      draft_id: draft?.id,
      pending_customer: pendingCustomerRef.current,
      pending_items: pendingItemsRef.current,
    }),
    [uiState, draft],
  );

  // ── Speak helper ────────────────────────────────────────────
  const speak = useCallback(async (text: string) => {
    const tts = ttsRef.current;
    if (!tts || !tts.isSupported()) return;
    setIsSpeaking(true);
    try {
      await tts.speak(text);
    } catch {
      // non-fatal — user can read on screen
    } finally {
      setIsSpeaking(false);
    }
  }, []);

  // ── Add / update turns ────────────────────────────────────
  const addTurn = useCallback((turn: ConversationTurn) => {
    setTurns((prev) => [...prev, turn]);
  }, []);

  const updateTurnText = useCallback((id: string, text: string) => {
    setTurns((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text } : t)),
    );
  }, []);

  // ── Confirm invoice ───────────────────────────────────────
  const confirmInvoice = useCallback(async () => {
    if (!draft) return;
    setUiState('SAVING');
    try {
      const confirmed = await api.confirmInvoice(draft.id);
      setDraft(confirmed);
      setUiState('INVOICE_CREATED');
      const msg = 'Invoice ban gaya! PDF download kar sakte hain.';
      addTurn(makeTurn('assistant', msg));
      await speak(msg);
    } catch (err) {
      const msg = `Invoice confirm nahi ho saka: ${(err as Error).message}`;
      addTurn(makeTurn('system', msg));
      setUiState('READY_FOR_CONFIRMATION');
    }
  }, [draft, speak, addTurn]);

  // ── Cancel invoice ────────────────────────────────────────
  const cancelInvoice = useCallback(async () => {
    setDraft(null);
    setUiState('IDLE');
    const msg = 'Invoice cancel kar diya.';
    addTurn(makeTurn('assistant', msg));
    await speak(msg);
  }, [speak, addTurn]);

  // ── Process final transcript ──────────────────────────────
  const processText = useCallback(
    async (text: string) => {
      // Add user turn (replace interim)
      if (interimTurnId.current) {
        updateTurnText(interimTurnId.current, text);
        interimTurnId.current = null;
      } else {
        addTurn(makeTurn('user', text));
      }

      setUiState('PROCESSING');

      try {
        const context = buildContext();
        const intent = await api.parseIntent(text, context);

        switch (intent.intent) {
          case 'confirm': {
            if (draft) {
              await confirmInvoice();
            } else {
              const msg = 'Koi invoice draft nahi hai confirm karne ke liye.';
              addTurn(makeTurn('assistant', msg));
              await speak(msg);
              setUiState('IDLE');
            }
            break;
          }

          case 'cancel': {
            await cancelInvoice();
            break;
          }

          case 'list_invoices': {
            setUiState('IDLE');
            const msg = 'Chaliye invoice history dekhtey hain!';
            addTurn(makeTurn('assistant', msg));
            await speak(msg);
            navigate('/history');
            break;
          }

          case 'create_invoice': {
            const resolvedCustomer =
              intent.customer_name ?? pendingCustomerRef.current ?? null;
            const resolvedItems =
              intent.items?.length ? intent.items : (pendingItemsRef.current ?? []);

            if (resolvedCustomer && resolvedItems.length > 0 && !intent.needs_clarification) {
              pendingCustomerRef.current = undefined;
              pendingItemsRef.current = undefined;
              // Create draft
              try {
                const newDraft = await api.createDraft({
                  customer_name: resolvedCustomer,
                  items: resolvedItems.map((item) => ({
                    product_name: item.product_name,
                    quantity: item.quantity,
                  })),
                });
                setDraft(newDraft);
                setUiState('READY_FOR_CONFIRMATION');

                const totalStr = `₹${newDraft.total.toLocaleString('en-IN')}`;
                const summary =
                  `${resolvedCustomer} ke liye invoice draft taiyaar hai. ` +
                  `Kul ${newDraft.line_items.length} item, total ${totalStr}. Confirm karein?`;
                addTurn(makeTurn('assistant', summary));
                await speak(summary);
              } catch (err) {
                const msg = `Invoice draft nahi ban saka: ${(err as Error).message}`;
                addTurn(makeTurn('system', msg));
                setUiState('IDLE');
                await speak('Invoice draft mein kuch problem aayi. Dobara try karein.');
              }
            } else {
              if (resolvedCustomer) pendingCustomerRef.current = resolvedCustomer;
              if (resolvedItems.length > 0) pendingItemsRef.current = resolvedItems;
              const question =
                intent.needs_clarification ??
                (!resolvedCustomer
                  ? 'Kis customer ke liye invoice banana hai?'
                  : 'Kaunsa product chahiye aur kitni quantity?');
              addTurn(makeTurn('assistant', question));
              setUiState('AWAITING_CLARIFICATION');
              await speak(question);
            }
            break;
          }

          case 'unknown':
          default: {
            const msg = 'Maafi chahta hoon, dobara bolein please.';
            addTurn(makeTurn('assistant', msg));
            setUiState('IDLE');
            await speak(msg);
            break;
          }
        }
      } catch (err) {
        const msg = `Kuch gadbad ho gayi: ${(err as Error).message}`;
        addTurn(makeTurn('system', msg));
        setUiState('IDLE');
      }
    },
    [buildContext, draft, confirmInvoice, cancelInvoice, speak, addTurn, updateTurnText, navigate],
  );

  // ── Start listening ───────────────────────────────────────
  const startListening = useCallback(() => {
    const stt = sttRef.current;
    if (!stt || !stt.isSupported()) return;

    setUiState('LISTENING');
    setIsListening(true);

    // Add a placeholder interim turn
    const interimTurn = makeTurn('user', '...');
    interimTurnId.current = interimTurn.id;
    addTurn(interimTurn);

    stt.start(
      (transcript, isFinal) => {
        // Update interim turn text
        if (interimTurnId.current) {
          updateTurnText(interimTurnId.current, transcript || '...');
        }

        if (isFinal && transcript.trim()) {
          stt.stop();
          setIsListening(false);
          processText(transcript.trim());
        }
      },
      (err) => {
        setIsListening(false);
        setUiState('IDLE');
        // Remove empty interim turn
        if (interimTurnId.current) {
          setTurns((prev) => prev.filter((t) => t.id !== interimTurnId.current));
          interimTurnId.current = null;
        }
        addTurn(makeTurn('system', `Mic error: ${err}`));
      },
    );
  }, [addTurn, updateTurnText, processText]);

  // ── Stop listening ────────────────────────────────────────
  const stopListening = useCallback(() => {
    sttRef.current?.stop();
    setIsListening(false);
    if (uiState === 'LISTENING') {
      setUiState('IDLE');
    }
  }, [uiState]);

  // ── Text fallback ─────────────────────────────────────────
  const submitText = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      interimTurnId.current = null;
      processText(text.trim());
    },
    [processText],
  );

  // ── Init providers on mount ───────────────────────────────
  useEffect(() => {
    const stt = createSTTProvider();
    const tts = createTTSProvider();
    sttRef.current = stt;
    ttsRef.current = tts;
    setSttSupported(stt.isSupported());

    // Fetch API mode
    api.getMode()
      .then((res) => setApiMode(res.mode))
      .catch(() => setApiMode('unknown'));

    return () => {
      stt.destroy();
      tts.cancel();
    };
  }, []);

  return {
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
  };
}
