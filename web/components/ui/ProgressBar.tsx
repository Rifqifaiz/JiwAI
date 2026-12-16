"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export function ProgressBar({
  value,
  max = 100,
  className,
  label,
  tone = "sage",
}: {
  value: number;
  max?: number;
  className?: string;
  label?: string;
  tone?: "sage" | "ink";
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-ink/10", className)}
    >
      <motion.div
        className={cn("h-full rounded-full", tone === "sage" ? "bg-sage" : "bg-ink")}
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
