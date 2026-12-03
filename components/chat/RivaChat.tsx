"use client";

import { useEffect, useRef, useState } from "react";
import { FaCommentDots, FaPhone, FaTimes, FaTrash, FaWhatsapp } from "react-icons/fa";
import { SITE } from "@/lib/site";

/**
 * Riva — floating newspaper-agency assistant.
 *
 * Chat bubble pinned bottom-right; WhatsApp + Call shortcuts on the left.
 * Only the chatbot sits on the right; everything else stays on the left.
 * Chat panel is fullscreen on mobile; clear-chat option in the header.
 * Backed by the server-side /api/chat route (Groq); no API key in the browser.
 * When offline, conversation falls back to WhatsApp or a phone call.
 */

type Msg = { role: "user" | "assistant"; content: string };

const NAME = "Riva";
const WHATSAPP_URL = `https://wa.me/${SITE.whatsapp}`;
const TEL_URL = `tel:${SITE.phone.replace(/\s/g, "")}`;

const GREETING: Msg = {
  role: "assistant",
  content: `Hi! A message from us at ${SITE.name} — I'm ${NAME}. Ask me about newspaper ads, name-change notices, cities, packages or pricing — or reach our desk on WhatsApp / call.`,
};

export function RivaChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  // WhatsApp + Call shortcuts on the left always provide the offline path.
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  function clearChat() {
    setMessages([GREETING]);
    setInput("");
  }

  async function send() {
    const text = input.trim();
    if (!text || sending) return;

    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.filter((m) => m !== GREETING).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = (await res.json()) as { reply?: string; offline?: boolean };

      if (!res.ok) throw new Error("chat failed");

      setMessages((cur) => [...cur, { role: "assistant", content: data.reply ?? offlineMessage() }]);
    } catch {
      setMessages((cur) => [...cur, { role: "assistant", content: offlineMessage() }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {/* Left side — WhatsApp + Call shortcuts, lifted just above the bottom marquee */}
      <div className="fixed bottom-[8.5rem] left-4 z-[60] flex flex-col gap-3 sm:left-6 lg:bottom-16">
        {/* WhatsApp */}
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          aria-label={`Chat with ${SITE.name} on WhatsApp`}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:bg-[#1ebe57] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/60"
        >
          <FaWhatsapp className="h-6 w-6" aria-hidden />
        </a>
        {/* Call */}
        <a
          href={TEL_URL}
          aria-label={`Call ${SITE.name} on ${SITE.phone}`}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-maroon text-white shadow-lg transition hover:scale-105 hover:bg-maroon-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon/50"
        >
          <FaPhone className="h-5 w-5" aria-hidden />
        </a>
      </div>

      {/* Chatbot message icon — only the chatbot sits on the right side */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? `Close ${NAME}` : `Chat with ${NAME}`}
        aria-expanded={open}
        className={`fixed bottom-16 right-4 z-[60] h-14 w-14 items-center justify-center rounded-full bg-maroon text-white shadow-xl transition hover:scale-105 hover:bg-maroon-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon/50 sm:bottom-16 sm:right-6 ${
          open ? "hidden sm:flex" : "flex"
        }`}
      >
        {open ? <FaTimes className="h-5 w-5" aria-hidden /> : <FaCommentDots className="h-6 w-6" aria-hidden />}
      </button>

      {/* Chat panel */}
      {open ? (
        <div
          role="dialog"
          aria-label={`${NAME} chat`}
          className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-white shadow-2xl sm:inset-auto sm:bottom-40 sm:right-6 sm:max-h-[70vh] sm:w-[min(92vw,380px)] sm:rounded-2xl sm:border sm:border-line"
        >
          <div className="flex items-center justify-between bg-maroon px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 font-display text-sm font-bold">
                {NAME[0]}
              </span>
              <div>
                <p className="font-display text-sm font-semibold leading-tight">{NAME}</p>
                <p className="text-[11px] text-white/80">{SITE.name} assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 1 ? (
                <button
                  type="button"
                  onClick={clearChat}
                  disabled={sending}
                  aria-label="Clear chat"
                  title="Clear chat"
                  className="rounded-full p-1 hover:bg-white/15 disabled:opacity-50"
                >
                  <FaTrash className="h-3.5 w-3.5" aria-hidden />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="rounded-full p-1 hover:bg-white/15"
              >
                <FaTimes className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-paper px-3 py-4">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-sm bg-maroon px-3 py-2 text-sm text-white"
                      : "max-w-[85%] rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-sm text-ink shadow-sm"
                  }
                >
                  {m.content}
                </div>
              </div>
            ))}
            {sending ? (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-sm text-slate shadow-sm">…</div>
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
            className="flex items-center gap-2 border-t border-line bg-white p-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${NAME}…`}
              className="h-10 flex-1 rounded-lg border border-line bg-paper px-3 text-sm outline-none focus:border-maroon/50 focus:ring-2 focus:ring-maroon/15"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="h-10 rounded-lg bg-maroon px-3 text-sm font-semibold text-white transition hover:bg-maroon-deep disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}

function offlineMessage() {
  return `I'm offline right now. Reach our desk on WhatsApp (+${SITE.whatsapp}) or call ${SITE.phone}. ${SITE.hours}.`;
}
