import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Calendar,
  ExternalLink,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import type { ClinicConfig, Lang } from '../types';
import {
  ALL_PROMPT_LABELS,
  type ChatMessage,
  getReplyForUserMessage,
  getTopicReply,
  getWelcomeMessage,
} from '../utils/dhanvantariBot';

interface DhanvantariChatbotProps {
  lang: Lang;
  config: ClinicConfig;
  onBookTopic: (topicTitle: string) => void;
}

const BOT_NAME: Record<Lang, string> = {
  gu: 'ધન્વંતરિ',
  en: 'Dhanvantari',
  hi: 'धन्वंतरि',
};

const BOT_SUBTITLE: Record<Lang, string> = {
  gu: 'આયુર્વેદિક માર્ગદર્શક',
  en: 'Ayurvedic Guide',
  hi: 'आयुर्वेदिक मार्गदर्शक',
};

export const DhanvantariChatbot: React.FC<DhanvantariChatbotProps> = ({
  lang,
  config,
  onBookTopic,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [getWelcomeMessage(lang)]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Update only the initial welcome message if user switches site language before chatting
  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome' ? [getWelcomeMessage(lang)] : prev
    );
  }, [lang]);

  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const appendExchange = (userText: string, reply: ChatMessage['reply']) => {
    const now = Date.now();
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${now}`,
        sender: 'user',
        text: userText,
        createdAt: now,
      },
      {
        id: `b-${now + 1}`,
        sender: 'bot',
        text: reply?.text ?? '',
        reply,
        createdAt: now + 1,
      },
    ]);
  };

  const handleQuickPrompt = (promptId: string) => {
    const label = ALL_PROMPT_LABELS[promptId]?.[lang] ?? promptId;
    const reply = getTopicReply(promptId, config, lang);
    appendExchange(label, reply);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput('');
    const reply = getReplyForUserMessage(trimmed, config, lang);
    appendExchange(trimmed, reply);
  };

  const handleReset = () => {
    setMessages([getWelcomeMessage(lang)]);
    setInput('');
  };

  const handleBookClick = (topicTitle?: string) => {
    setOpen(false);
    onBookTopic(topicTitle ?? '');
  };

  const buildWaUrl = (text?: string) =>
    `https://wa.me/91${config.primaryPhone}?text=${encodeURIComponent(
      text || 'નમસ્તે, સનશાઇન આયુર્વેદા ક્લિનિકમાં મુલાકાત માટે માહિતી જોઈએ છે.'
    )}`;

  const portalTarget = typeof document !== 'undefined' ? document.body : null;
  if (!portalTarget) return null;

  return createPortal(
    <>
      {/* Floating Launcher Button — portaled to body so overflow/stacking never hides it on mobile/tablet/desktop */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={
            lang === 'en'
              ? 'Open Dhanvantari Ayurvedic Assistant'
              : lang === 'hi'
                ? 'धन्वंतरि आयुर्वेदिक सहायक खोलें'
                : 'ધન્વંતરિ આયુર્વેદિક માર્ગદર્શક ખોલો'
          }
          className="dhan-launcher gap-2 rounded-2xl border border-[#e3d2ab] bg-[#103e32] px-3.5 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform duration-150 hover:scale-[1.03] hover:bg-[#155340] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a95512] md:px-4"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#e5cfa0] text-[#103e32]">
            <Leaf className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap leading-[1.45]">{BOT_NAME[lang]}</span>
        </button>
      )}

      {/* Dhanvantari Chat Window */}
      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label={BOT_NAME[lang]}
          className="dhan-window modal-enter flex flex-col overflow-hidden rounded-2xl border border-[#d6ccb4] bg-[#fffcf6] text-[#143f34] shadow-2xl"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#0d3329] bg-[#103e32] px-4 py-3 text-white">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e5cfa0] text-[#103e32]">
                <Leaf className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h2
                  className={`dhan-title text-base font-bold ${
                    lang === 'en' ? 'font-display' : 'font-sans'
                  }`}
                >
                  {BOT_NAME[lang]}
                </h2>
                <p className="text-[11.5px] leading-[1.45] text-[#e5cfa0]">
                  {BOT_SUBTITLE[lang]} · Sunshine Ayurveda
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title={lang === 'en' ? 'New chat' : lang === 'hi' ? 'नई चैट' : 'નવી ચેટ'}
                aria-label={lang === 'en' ? 'Restart chat' : lang === 'hi' ? 'चैट रीसेट करें' : 'ચેટ ફરી શરૂ કરો'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={lang === 'en' ? 'Close Dhanvantari' : lang === 'hi' ? 'धन्वंतरि बंद करें' : 'ધન્વંતરિ બંધ કરો'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Message List */}
          <div
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto bg-[#faf6ec] px-3.5 py-3.5"
          >
            {messages.map((msg) => {
              if (msg.sender === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-[#155340] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              const r = msg.reply;
              return (
                <div key={msg.id} className="flex flex-col items-start gap-2">
                  <div
                    className={`w-full max-w-[94%] rounded-2xl rounded-bl-sm border px-3.5 py-3 text-[13.5px] leading-relaxed ${
                      r?.isEmergency
                        ? 'border-[#e5b3a7] bg-[#fdf0ec] text-[#6d200d]'
                        : 'border-[#e3d9c3] bg-white text-[#143f34]'
                    }`}
                  >
                    {r?.title && (
                      <p className="mb-1 flex items-center gap-1.5 font-display text-[14.5px] font-bold">
                        {r.isEmergency && (
                          <AlertTriangle className="h-4 w-4 shrink-0 text-[#9c2a10]" aria-hidden="true" />
                        )}
                        <span>{r.title}</span>
                      </p>
                    )}

                    <p>{r?.text || msg.text}</p>

                    {r?.bullets && r.bullets.length > 0 && (
                      <ul className="mt-2 space-y-1 border-t border-[#efe7d5] pt-2 text-[12.5px] text-[#355246]">
                        {r.bullets.map((line, idx) => (
                          <li key={idx} className="flex gap-1.5">
                            <span className="mt-[2px] text-[#8c440e]" aria-hidden="true">•</span>
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {r?.prefer && r.prefer.length > 0 && (
                      <div className="mt-2.5 space-y-1 border-t border-[#efe7d5] pt-2 text-[12.5px]">
                        <p className="font-semibold text-[#155340]">
                          {lang === 'en' ? 'Helpful foods:' : lang === 'hi' ? 'लाभदायक आहार:' : 'શું લેવું:'}{' '}
                          <span className="font-normal text-[#355246]">{r.prefer.join(', ')}</span>
                        </p>
                        {r.avoid && r.avoid.length > 0 && (
                          <p className="font-semibold text-[#8c440e]">
                            {lang === 'en' ? 'Try to avoid:' : lang === 'hi' ? 'परहेज करें:' : 'શું ટાળવું:'}{' '}
                            <span className="font-normal text-[#4f3b2e]">{r.avoid.join(', ')}</span>
                          </p>
                        )}
                      </div>
                    )}

                    {r?.note && (
                      <p className="mt-2.5 border-t border-[#efe7d5] pt-2 text-[11px] leading-snug text-[#5a7165]">
                        {r.note}
                      </p>
                    )}

                    {(r?.bookTopic !== undefined || r?.whatsappText || r?.showCall || r?.showMap) && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {r.bookTopic !== undefined && (
                          <button
                            type="button"
                            onClick={() => handleBookClick(r.bookTopic)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#155340] px-2.5 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#103e32] whitespace-nowrap"
                          >
                            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {lang === 'en' ? 'Book Visit' : lang === 'hi' ? 'बुक करें' : 'બુક કરો'}
                          </button>
                        )}
                        {r.whatsappText && (
                          <a
                            href={buildWaUrl(r.whatsappText)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#c8dacb] bg-[#eef5ef] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#155340] transition-colors hover:bg-[#e1efe3] whitespace-nowrap"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            WhatsApp
                          </a>
                        )}
                        {r.showCall && (
                          <a
                            href={`tel:+91${config.primaryPhone}`}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#fffcf6] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#143f34] transition-colors hover:bg-[#f4efe2] whitespace-nowrap"
                          >
                            <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {lang === 'en' ? 'Call' : lang === 'hi' ? 'कॉल' : 'કૉલ'}
                          </a>
                        )}
                        {r.showMap && (
                          <a
                            href={config.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#fffcf6] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#8c440e] transition-colors hover:bg-[#f8efe0] whitespace-nowrap"
                          >
                            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {lang === 'en' ? 'Maps' : lang === 'hi' ? 'नक्शा' : 'નકશો'}
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {r?.followUps && r.followUps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {r.followUps.map((fid) => {
                        const label = ALL_PROMPT_LABELS[fid]?.[lang];
                        if (!label) return null;
                        return (
                          <button
                            key={fid}
                            type="button"
                            onClick={() => handleQuickPrompt(fid)}
                            className="min-h-[34px] max-w-full rounded-lg border border-[#d9ceb5] bg-white px-2.5 py-1.5 text-left text-[12px] font-medium leading-[1.4] text-[#155340] transition-colors hover:border-[#155340] hover:bg-[#eef4eb]"
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex shrink-0 items-center gap-2 border-t border-[#e3d9c3] bg-white px-3 py-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === 'en'
                  ? 'Type your problem (e.g. acidity, knee pain)...'
                  : lang === 'hi'
                    ? 'अपनी समस्या लिखें (जैसे एसिडिटी, घुटने दर्द)...'
                    : 'તમારી તકલીફ લખો (દા.ત. એસિડિટી, સાંધાનો દુખાવો)...'
              }
              aria-label={
                lang === 'en'
                  ? 'Ask Dhanvantari'
                  : lang === 'hi'
                    ? 'धन्वंतरि से पूछें'
                    : 'ધન્વંતરિને પૂછો'
              }
              className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-[#d6ccb4] bg-[#fbfaf6] px-3.5 text-[13.5px] text-[#143f34] placeholder:text-[#7a8f84] focus:border-[#155340] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#155340]/20"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label={lang === 'en' ? 'Send message' : lang === 'hi' ? 'संदेश भेजें' : 'મેસેજ મોકલો'}
              className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#155340] text-white transition-colors hover:bg-[#103e32] disabled:opacity-45"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>,
    portalTarget
  );
};
