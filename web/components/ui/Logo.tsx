import { CheckCheck } from "lucide-react";
import { cn } from "@/lib/cn";

/** Logo JiwAI: teks + ikon centang ganda sage. */
export function Logo({ size = "md", className }: { size?: "sm" | "md"; className?: string }) {
  const s = size === "sm";
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-bold tracking-[-0.03em] text-ink", className)}>
      <CheckCheck size={s ? 16 : 22} strokeWidth={1.5} className="text-sage" aria-hidden />
      <span className={s ? "text-[14px]" : "text-[19px]"}>JiwAI</span>
    </span>
  );
}
