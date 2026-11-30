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
  serviceNotice: string | null;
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

type ReplyLanguage = 'english' | 'hindi' | 'hinglish';

function detectReplyLanguage(text: string): ReplyLanguage {
  if (/[\u0900-\u097F]/.test(text)) return 'hindi';
  if (/\b(ke|ka|ki|liye|banao|bana|karo|hai|chahiye|kitne|dikhao)\b/i.test(text)) {
    return 'hinglish';
  }
  return 'english';
}

function localized(
  language: ReplyLanguage,
  english: string,
  hindi: string,
  hinglish: string,
): string {
  if (language === 'hindi') return hindi;
  if (language === 'hinglish') return hinglish;
  return english;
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
  const [serviceNotice, setServiceNotice] = useState<string | null>(null);
  const [sttSupported, setSttSupported] = useState(true);

  // Keep mutable ref to current interim user turn id so we can update it
  const interimTurnId = useRef<string | null>(null);
  const pendingCustomerRef = useRef<string | undefined>(undefined);
  const pendingItemsRef = useRef<ParsedIntentItem[] | undefined>(undefined);
  const pendingProductRef = useRef<string | undefined>(undefined);

  const sttRef = useRef<SpeechToTextProvider | null>(null);
  const ttsRef = useRef<TextToSpeechProvider | null>(null);
  const voiceInputLanguageRef = useRef('hi-IN');
  const replyLanguageRef = useRef<ReplyLanguage>('hinglish');
  const voiceSessionActiveRef = useRef(false);
  const isListeningRef = useRef(false);
  const startListeningRef = useRef<() => void>(() => undefined);

  // Build conversation context from current state
  const buildContext = useCallback(
    () => ({
      state: uiState,
      draft_id: draft?.id,
      pending_customer: pendingCustomerRef.current,
      pending_items: pendingItemsRef.current,
      pending_product: pendingProductRef.current,
    }),
    [uiState, draft],
  );

  // ── Speak helper ────────────────────────────────────────────
  const speak = useCallback(async (text: string) => {
    const tts = ttsRef.current;
    if (!tts || !tts.isSupported()) {
      setServiceNotice('Text-to-speech is unavailable in this browser. Read the assistant reply on screen.');
      return;
    }
    setIsSpeaking(true);
    try {
      const lang = replyLanguageRef.current === 'english' ? 'en-IN' : 'hi-IN';
      await tts.speak(text, lang);
    } catch {
      setServiceNotice('Voice playback failed. Read the assistant reply on screen.');
    } finally {
      setIsSpeaking(false);
    }
  }, []);

  const speakAndListenAgain = useCallback(async (text: string) => {
    await speak(text);
    if (!voiceSessionActiveRef.current) return;
    window.setTimeout(() => {
      if (voiceSessionActiveRef.current) startListeningRef.current();
    }, 250);
  }, [speak]);

  const capabilityReply = useCallback(() => localized(
    replyLanguageRef.current,
    'I can create an invoice, show invoice history, and confirm or cancel a draft. Tell me the customer, items, and quantities to get started. You can also manage customers, products, and payments in the workspace. What would you like to do?',
    'मैं इनवॉइस बना सकता हूँ, इनवॉइस की सूची दिखा सकता हूँ, और ड्राफ़्ट की पुष्टि या उसे रद्द कर सकता हूँ। ग्राहक, सामान और मात्रा बताकर शुरू करें। ग्राहक, सामान और पेमेंट workspace में भी देख सकते हैं। आप क्या करना चाहेंगे?',
    'Main invoice bana sakta hoon, invoice history dikha sakta hoon, aur draft confirm ya cancel kar sakta hoon. Customer, item aur quantity bata kar shuru karein. Customers, products aur payments workspace mein bhi manage kar sakte hain. Aap kya karna chahenge?',
  ), []);

  const askAgainReply = useCallback(() => localized(
    replyLanguageRef.current,
    'I did not understand that. You can ask me a question, create an invoice, show invoice history, or ask for examples.',
    'मैं समझ नहीं पाया। आप सवाल पूछ सकते हैं, इनवॉइस बना सकते हैं, इनवॉइस की सूची देख सकते हैं, या उदाहरण माँग सकते हैं।',
    'Mujhe yeh samajh nahi aaya. Aap sawaal pooch sakte hain, invoice bana sakte hain, invoice history dekh sakte hain, ya examples maang sakte hain.',
  ), []);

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
      voiceSessionActiveRef.current = false;
      const msg = localized(
        replyLanguageRef.current,
        'The invoice is confirmed. You can download its PDF now.',
        'इनवॉइस की पुष्टि हो गई है। अब आप PDF डाउनलोड कर सकते हैं।',
        'Invoice confirm ho gaya hai. Ab aap PDF download kar sakte hain.',
      );
      addTurn(makeTurn('assistant', msg));
      await speak(msg);
    } catch (err) {
      const msg = `Invoice confirm nahi ho saka: ${(err as Error).message}`;
      addTurn(makeTurn('system', msg));
      setUiState('READY_FOR_CONFIRMATION');
      await speakAndListenAgain(localized(
        replyLanguageRef.current,
        'I could not confirm the invoice. Please try again or review the draft.',
        'इनवॉइस की पुष्टि नहीं हो सकी। फिर कोशिश करें या ड्राफ़्ट जाँचें।',
        'Invoice confirm nahi ho saka. Dobara try karein ya draft check karein.',
      ));
    }
  }, [draft, speak, speakAndListenAgain, addTurn]);

  // ── Cancel invoice ────────────────────────────────────────
  const cancelInvoice = useCallback(async () => {
    voiceSessionActiveRef.current = false;
    sttRef.current?.stop();
    setIsListening(false);
    isListeningRef.current = false;
    if (interimTurnId.current) {
      const interimId = interimTurnId.current;
      setTurns((prev) => prev.filter((turn) => turn.id !== interimId));
      interimTurnId.current = null;
    }

    if (draft?.status === 'CONFIRMED') {
      const msg = localized(
        replyLanguageRef.current,
        'This invoice is already confirmed and cannot be cancelled here.',
        'इस इनवॉइस की पुष्टि हो चुकी है और इसे यहाँ रद्द नहीं किया जा सकता।',
        'Yeh invoice pehle hi confirm ho chuka hai, ise yahan cancel nahi kar sakte.',
      );
      addTurn(makeTurn('assistant', msg));
      setUiState('INVOICE_CREATED');
      await speak(msg);
      return;
    }

    if (draft?.status === 'DRAFT') {
      try {
        await api.cancelInvoice(draft.id);
      } catch (err) {
        const msg = (err as Error).message || 'The draft could not be cancelled.';
        addTurn(makeTurn('system', msg));
        setUiState('READY_FOR_CONFIRMATION');
        await speak(msg);
        return;
      }
    }

    pendingCustomerRef.current = undefined;
    pendingItemsRef.current = undefined;
    pendingProductRef.current = undefined;
    setDraft(null);
    setUiState('IDLE');
    const msg = draft?.status === 'DRAFT'
      ? localized(
          replyLanguageRef.current,
          'The draft invoice was cancelled.',
          'इनवॉइस ड्राफ़्ट रद्द कर दिया गया है।',
          'Invoice draft cancel kar diya hai.',
        )
      : localized(
          replyLanguageRef.current,
          'I cleared the current conversation. There was no saved draft to cancel.',
          'मौजूदा बातचीत साफ़ कर दी है। रद्द करने के लिए कोई सेव किया हुआ ड्राफ़्ट नहीं था।',
          'Current conversation clear kar di. Cancel karne ke liye saved draft nahi tha.',
        );
    addTurn(makeTurn('assistant', msg));
    await speak(msg);
  }, [draft, speak, addTurn]);

  // ── Process final transcript ──────────────────────────────
  const processText = useCallback(
    async (text: string) => {
      replyLanguageRef.current = detectReplyLanguage(text);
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
        setServiceNotice(intent.service_notice ?? null);
        if (intent.service_notice) {
          addTurn(makeTurn('system', intent.service_notice));
        }

        switch (intent.intent) {
          case 'confirm': {
            if (draft) {
              await confirmInvoice();
            } else {
              const msg = localized(
                replyLanguageRef.current,
                'There is no draft invoice to confirm. Tell me what you would like to do.',
                'पुष्टि करने के लिए कोई इनवॉइस ड्राफ़्ट नहीं है। बताइए, आप क्या करना चाहेंगे?',
                'Confirm karne ke liye koi invoice draft nahi hai. Bataiye, aap kya karna chahenge?',
              );
              addTurn(makeTurn('assistant', msg));
              setUiState('IDLE');
              await speakAndListenAgain(msg);
            }
            break;
          }

          case 'cancel': {
            await cancelInvoice();
            break;
          }

          case 'list_invoices': {
            voiceSessionActiveRef.current = false;
            setUiState('IDLE');
            const msg = localized(
              replyLanguageRef.current,
              'Opening your invoice history.',
              'इनवॉइस की सूची खोल रहा हूँ।',
              'Invoice history khol raha hoon.',
            );
            addTurn(makeTurn('assistant', msg));
            await speak(msg);
            navigate('/history');
            break;
          }

          case 'chat':
          case 'help': {
            const msg = intent.assistant_message || capabilityReply();
            addTurn(makeTurn('assistant', msg));
            setUiState(draft ? 'READY_FOR_CONFIRMATION' : 'IDLE');
            await speakAndListenAgain(msg);
            break;
          }

          case 'create_invoice': {
            if (draft?.status === 'DRAFT') {
              const msg = localized(
                replyLanguageRef.current,
                'There is already a draft awaiting confirmation. Confirm or cancel it before starting another invoice.',
                'एक ड्राफ़्ट पुष्टि की प्रतीक्षा में है। नया इनवॉइस शुरू करने से पहले इसकी पुष्टि करें या इसे रद्द करें।',
                'Ek draft confirmation ka wait kar raha hai. Naya invoice shuru karne se pehle ise confirm ya cancel karein.',
              );
              addTurn(makeTurn('assistant', msg));
              setUiState('READY_FOR_CONFIRMATION');
              await speakAndListenAgain(msg);
              break;
            }

            const resolvedCustomer =
              intent.customer_name ?? pendingCustomerRef.current ?? null;
            const resolvedItems =
              intent.items?.length ? intent.items : (pendingItemsRef.current ?? []);

            if (resolvedCustomer && resolvedItems.length > 0 && !intent.needs_clarification) {
              // Create draft
              try {
                const newDraft = await api.createDraft({
                  customer_name: resolvedCustomer,
                  items: resolvedItems.map((item) => ({
                    product_name: item.product_name,
                    quantity: item.quantity,
                  })),
                });
                pendingCustomerRef.current = undefined;
                pendingItemsRef.current = undefined;
                pendingProductRef.current = undefined;
                setDraft(newDraft);
                setUiState('READY_FOR_CONFIRMATION');

                const totalStr = `₹${newDraft.total.toLocaleString('en-IN')}`;
                const summary = localized(
                  replyLanguageRef.current,
                  `The draft invoice for ${resolvedCustomer} is ready. ${newDraft.line_items.length} item(s), total ${totalStr}. Would you like to confirm it?`,
                  `${resolvedCustomer} के लिए इनवॉइस ड्राफ़्ट तैयार है। ${newDraft.line_items.length} सामान, कुल ${totalStr}। क्या इसकी पुष्टि करें?`,
                  `${resolvedCustomer} ke liye invoice draft taiyaar hai. ${newDraft.line_items.length} item, total ${totalStr}. Confirm karein?`,
                );
                addTurn(makeTurn('assistant', summary));
                await speakAndListenAgain(summary);
              } catch (err) {
                const msg = `Invoice draft nahi ban saka: ${(err as Error).message}`;
                addTurn(makeTurn('system', msg));
                // Keep the extracted entities so the user can correct a
                // customer or product name without repeating the whole order.
                setUiState('AWAITING_CLARIFICATION');
                await speakAndListenAgain(localized(
                  replyLanguageRef.current,
                  'The draft could not be created. Please correct the customer or product name and try again.',
                  'इनवॉइस ड्राफ़्ट नहीं बन सका। ग्राहक या सामान का नाम सुधारकर फिर बोलें।',
                  'Invoice draft nahi ban saka. Customer ya item ka naam sudhaar kar dobara bolein.',
                ));
              }
            } else {
              if (resolvedCustomer) pendingCustomerRef.current = resolvedCustomer;
              if (resolvedItems.length > 0) pendingItemsRef.current = resolvedItems;
              if (intent.pending_product) pendingProductRef.current = intent.pending_product;
              const question =
                intent.needs_clarification ??
                (!resolvedCustomer && resolvedItems.length === 0
                  ? localized(
                      replyLanguageRef.current,
                      'Tell me the customer name, products, and quantities.',
                      'ग्राहक का नाम, सामान और मात्रा बताइए।',
                      'Customer ka naam, items aur quantity bataiye.',
                    )
                  : !resolvedCustomer
                    ? localized(
                        replyLanguageRef.current,
                        'What is the customer’s name?',
                        'ग्राहक का नाम क्या है?',
                        'Customer ka naam kya hai?',
                      )
                    : localized(
                        replyLanguageRef.current,
                        'Which product and quantity should I add?',
                        'कौन सा सामान और कितनी मात्रा जोड़ूँ?',
                        'Kaunsa item aur kitni quantity add karoon?',
                      ));
              addTurn(makeTurn('assistant', question));
              setUiState('AWAITING_CLARIFICATION');
              await speakAndListenAgain(question);
            }
            break;
          }

          case 'unknown':
          default: {
            const msg = askAgainReply();
            addTurn(makeTurn('assistant', msg));
            setUiState(draft ? 'READY_FOR_CONFIRMATION' : 'IDLE');
            await speakAndListenAgain(msg);
            break;
          }
        }
      } catch (err) {
        const msg = (err as Error).message || 'The request failed. Please try again.';
        addTurn(makeTurn('system', msg));
        setUiState(draft ? 'READY_FOR_CONFIRMATION' : 'IDLE');
        await speakAndListenAgain(localized(
          replyLanguageRef.current,
          'I could not reach the assistant service. Check your connection and try again.',
          'सहायक सेवा से संपर्क नहीं हो सका। कनेक्शन जाँचकर फिर कोशिश करें।',
          'Assistant service se connect nahi ho saka. Connection check karke dobara try karein.',
        ));
      }
    },
    [buildContext, draft, confirmInvoice, cancelInvoice, speak, speakAndListenAgain, addTurn, updateTurnText, navigate, capabilityReply, askAgainReply],
  );

  // ── Start listening ───────────────────────────────────────
  const startListening = useCallback(() => {
    const stt = sttRef.current;
    if (!stt || !stt.isSupported() || isListeningRef.current) return;

    voiceSessionActiveRef.current = true;
    isListeningRef.current = true;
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
          isListeningRef.current = false;
          setIsListening(false);
          processText(transcript.trim());
        }
      },
      (err) => {
        voiceSessionActiveRef.current = false;
        isListeningRef.current = false;
        setIsListening(false);
        setUiState('IDLE');
        // Remove empty interim turn
        if (interimTurnId.current) {
          setTurns((prev) => prev.filter((t) => t.id !== interimTurnId.current));
          interimTurnId.current = null;
        }
        addTurn(makeTurn('system', `Mic error: ${err}`));
      },
      voiceInputLanguageRef.current,
    );
  }, [addTurn, updateTurnText, processText]);
  startListeningRef.current = startListening;

  // ── Stop listening ────────────────────────────────────────
  const stopListening = useCallback(() => {
    voiceSessionActiveRef.current = false;
    sttRef.current?.stop();
    isListeningRef.current = false;
    setIsListening(false);
    if (interimTurnId.current) {
      const interimId = interimTurnId.current;
      setTurns((prev) => prev.filter((turn) => turn.id !== interimId));
      interimTurnId.current = null;
    }
    if (uiState === 'LISTENING') {
      setUiState('IDLE');
    }
  }, [uiState]);

  // ── Text fallback ─────────────────────────────────────────
  const submitText = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      if (isListeningRef.current) {
        sttRef.current?.stop();
        isListeningRef.current = false;
        setIsListening(false);
      }
      if (interimTurnId.current) {
        const interimId = interimTurnId.current;
        setTurns((prev) => prev.filter((turn) => turn.id !== interimId));
      }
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

    api.getSettings()
      .then((settings) => {
        voiceInputLanguageRef.current = settings.voice_lang;
        if (settings.voice_lang === 'en-IN') replyLanguageRef.current = 'english';
      })
      .catch(() => {
        // Hindi is the first-run default; keep it when settings are unavailable.
      });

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
    serviceNotice,
    sttSupported,
    startListening,
    stopListening,
    confirmInvoice,
    cancelInvoice,
    submitText,
  };
}
