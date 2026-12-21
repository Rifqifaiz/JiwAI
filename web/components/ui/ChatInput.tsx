"use client";
import { ArrowUp } from "lucide-react";
import { useLang } from "@/lib/i18n";

/** Kolom ketik chat (terkontrol). */
export function ChatInput({
  value,
  onChange,
  onSend,
  disabled,
  placeholder,
  maxLength = 1000,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
}) {
  const { isEn } = useLang();
  const ph = placeholder ?? (isEn ? "Write your reply…" : "Tulis balasanmu…");

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled && value.trim()) onSend();
      }}
    >
      <label className="sr-only" htmlFor="chat-input">
        {isEn ? "Message" : "Pesan"}
      </label>
      <input
        id="chat-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        maxLength={maxLength}
        autoComplete="off"
        placeholder={ph}
        className="min-h-12 flex-1 rounded-full bg-white/75 px-5 text-body text-ink shadow-soft placeholder:text-ink/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 disabled:opacity-60"
      />
      <button
        type="submit"
        aria-label={isEn ? "Send" : "Kirim"}
        disabled={disabled || !value.trim()}
        className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-paper shadow-soft transition-opacity disabled:opacity-40"
      >
        <ArrowUp size={20} strokeWidth={1.5} />
      </button>
    </form>
  );
}
