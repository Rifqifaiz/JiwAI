import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Label kecil statis, atau chip yang bisa dipilih bila diberi onClick. */
export function Chip({
  active,
  className,
  as = "span",
  ...rest
}: ComponentProps<"button"> & { active?: boolean; as?: "span" | "button" }) {
  const cls = cn(
    "inline-flex items-center gap-1.5 rounded-full text-label font-medium transition-colors duration-200",
    as === "button" ? "min-h-11 px-4 text-[14px]" : "px-2.5 py-1",
    active ? "bg-ink text-paper" : "bg-white/60 text-ink",
    className
  );
  if (as === "button") return <button type="button" aria-pressed={active} {...rest} className={cls} />;
  return <span className={cls}>{rest.children}</span>;
}
