"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Headphones, Bot } from "lucide-react";

const SUPPORT_PHONE = "917200477413";
const QUICK = ["Delivery time?", "Return policy", "Payment options", "I have a complaint"];

export default function CustomerAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! Welcome to Honey Badger. 👋\nI can help with products, orders, delivery, payments and returns. தமிழ் / English / Tanglish — எதிலும் கேளுங்கள்!" }
  ]);
  const bottom = useRef(null);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open]);

  async function send(text = input) {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setMessages((old) => [...old, { role: "user", content: message }]);
    setBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
      const data = await response.json();
      setMessages((old) => [...old, { role: "assistant", content: data.reply || "Sorry, I couldn't process that. Please contact our support team." }]);
    } catch {
      setMessages((old) => [...old, { role: "assistant", content: "Connection issue. Please try again or contact our support team on WhatsApp." }]);
    } finally { setBusy(false); }
  }

  function complain() {
    const text = encodeURIComponent("Hi Honey Badger Support, I need help with a complaint.\nPlease assist me.");
    window.open(`https://wa.me/${SUPPORT_PHONE}?text=${text}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="fixed bottom-5 right-5 z-[60]">
      {open && (
        <section style={{ height: "min(560px, calc(100dvh - 110px))", width: "min(370px, calc(100vw - 28px))" }} className="mb-3 flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl" aria-label="Honey Badger customer assistant">
          <header className="flex items-center justify-between bg-neutral-950 px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-orange-500"><Bot size={22}/></span>
              <div><p className="font-bold">Honey Badger Assist</p><p className="text-[11px] text-orange-200">Customer support · 24/7</p></div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 hover:bg-white/10"><X size={20}/></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto bg-neutral-50 p-3">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "ml-auto rounded-br-sm bg-orange-500 text-white" : "rounded-bl-sm border border-neutral-200 bg-white text-neutral-800"}`}>{m.content}</div>
            ))}
            {busy && <p className="text-xs text-neutral-500">Typing…</p>}
            <div ref={bottom}/>
          </div>
          <div className="border-t bg-white p-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {QUICK.map((q) => <button key={q} onClick={() => q === "I have a complaint" ? complain() : send(q)} className="rounded-full border border-orange-200 px-2.5 py-1.5 text-[11px] font-medium text-neutral-700 hover:bg-orange-50">{q}</button>)}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000} placeholder="Type your message…" aria-label="Message" className="min-w-0 flex-1 rounded-full border border-neutral-300 px-4 py-2.5 text-sm outline-none focus:border-orange-500"/>
              <button disabled={!input.trim() || busy} aria-label="Send message" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-500 text-white disabled:opacity-50"><Send size={17}/></button>
            </form>
            <button onClick={complain} className="mt-2 flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-orange-600"><Headphones size={14}/> Talk to human support on WhatsApp</button>
          </div>
        </section>
      )}
      <button onClick={() => setOpen((v) => !v)} aria-label={open ? "Close customer assistant" : "Open customer assistant"} className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-500 text-white shadow-xl ring-4 ring-white transition hover:scale-105">
        {open ? <X size={25}/> : <MessageCircle size={25}/>}
      </button>
    </div>
  );
}
