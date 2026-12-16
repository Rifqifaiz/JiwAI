import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Tone = "glass" | "sage" | "cream" | "solid";

const tones: Record<Tone, string> = {
  glass: "glass shadow-soft",
  sage: "bg-sage/30 shadow-soft",
  cream: "bg-paper/80 shadow-soft",
  solid: "bg-white shadow-soft",
};

export function Card({
  tone = "glass",
  className,
  ...rest
}: ComponentProps<"div"> & { tone?: Tone }) {
  return <div {...rest} className={cn("rounded-card p-5", tones[tone], className)} />;
}
