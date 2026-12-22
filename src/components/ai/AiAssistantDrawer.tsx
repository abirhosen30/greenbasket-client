"use client";

import { Bot, Send, Sparkles, X } from "lucide-react";
import * as React from "react";
import { AiMarkdown } from "@/components/ai/AiMarkdown";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import { useCartUiStore } from "@/store/useCartUiStore";
import type { ApiResponse } from "@/types";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_PROMPTS = [
  "Plan a healthy weekly grocery list under ৳1500",
  "What ingredients do I need for avocado toast?",
  "Suggest alternatives if baby spinach is low in stock",
];

export function AiAssistantDrawer() {
  const isOpen = useCartUiStore((s) => s.isAiDrawerOpen);
  const setOpen = useCartUiStore((s) => s.setAiDrawerOpen);

  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm your GreenBasket AI Grocery Assistant. Ask me for meal ideas, weekly shopping lists, unit guides, or in-stock product recommendations.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const nextHistory = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await apiFetch<ApiResponse<{ reply: string }>>("/ai/chat", {
        method: "POST",
        body: {
          message: trimmed,
          history: messages.slice(-6),
        },
      });
      setMessages([...nextHistory, { role: "assistant", content: res.data.reply }]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "AI Assistant is temporarily unavailable. Please try again.";
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open AI Grocery Assistant"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[var(--gb-primary)] px-4 py-3 text-sm font-medium text-white shadow-lg hover:bg-[var(--gb-primary-hover)] cursor-pointer"
      >
        <Sparkles className="h-4 w-4" />
        <span className="hidden sm:inline">Ask Grocery AI</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-lg flex-col border-l border-[var(--gb-border)] bg-[var(--gb-canvas)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--gb-border)] bg-[var(--gb-primary)] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-semibold">AI Grocery Assistant</h2>
              <p className="text-xs text-white/80">Powered by Gemini &amp; live catalog</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close AI Assistant"
            className="rounded-full p-1.5 hover:bg-white/15 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[var(--gb-primary)] text-white whitespace-pre-wrap"
                    : "border border-[var(--gb-border)] bg-[var(--gb-surface)] text-[var(--gb-text-primary)]"
                }`}
              >
                {msg.role === "user" ? msg.content : <AiMarkdown content={msg.content} />}
              </div>
            </div>
          ))}

          {isLoading ? (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] px-4 py-2.5 text-xs text-[var(--gb-text-secondary)]">
                Checking fresh catalog and thinking...
              </div>
            </div>
          ) : null}

          {errorMsg ? (
            <div className="rounded-xl border border-[var(--gb-danger-text)]/30 bg-[var(--gb-danger-bg)] px-3.5 py-2.5 text-xs text-[var(--gb-danger-text)]">
              {errorMsg}
            </div>
          ) : null}

          {messages.length <= 2 ? (
            <div className="pt-2 space-y-1.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--gb-text-muted)]">
                Try asking
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3 py-1.5 text-left text-xs text-[var(--gb-text-primary)] hover:border-[var(--gb-primary)] cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2 border-t border-[var(--gb-border)] bg-[var(--gb-surface)] p-3.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about recipes, prices, or substitutes..."
            className="h-10 flex-1 rounded-full border border-[var(--gb-border)] bg-[var(--gb-canvas)] px-4 text-sm text-[var(--gb-text-primary)] placeholder:text-[var(--gb-text-muted)] focus:border-[var(--gb-primary)] focus:outline-none"
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
