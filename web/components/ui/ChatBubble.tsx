"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import type { ChatMessage } from "@/lib/types";
import { fadeUp } from "@/lib/motion";

export function ChatBubble({ message }: { message: ChatMessage }) {
  if (message.from === "system") {
    return (
      <motion.p variants={fadeUp} className="mx-auto max-w-[85%] text-center text-label text-ink/70">
        {message.text}
      </motion.p>
    );
  }
  const mine = message.from === "me";
  return (
    <motion.div variants={fadeUp} className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <p
        className={cn(
          "max-w-[80%] rounded-[20px] px-4 py-2.5 text-body",
          mine ? "rounded-br-md bg-ink text-paper" : "rounded-bl-md bg-white/70 text-ink shadow-soft"
        )}
      >
        {message.text}
      </p>
    </motion.div>
  );
}

export function ChatList({ messages, className }: { messages: ChatMessage[]; className?: string }) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
      className={cn("flex flex-col gap-3", className)}
    >
      {messages.map((m) => (
        <ChatBubble key={m.id} message={m} />
      ))}
    </motion.div>
  );
}
