import Image from "next/image";
import mark from "@/assets/brand/jiwai-mark.png";
import { cn } from "@/lib/cn";

/** Logo JiwAI: Lidah Mertua & Lumut bergandengan + tulisan "Jiw" hijau tua dan "AI" sage. */
export function Logo({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const px = size === "sm" ? 28 : size === "md" ? 32 : 44;
  const text = size === "sm" ? "text-[15px]" : size === "md" ? "text-[20px]" : "text-[28px]";
  const spark = size === "sm" ? "size-2 -right-1.5 -top-0.5" : size === "md" ? "size-2.5 -right-2 -top-1" : "size-3 -right-2.5 -top-1";
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-extrabold tracking-[-0.03em]", className)}>
      <Image src={mark} alt="" width={px} height={px} className="rounded-[28%] shadow-[0_1px_3px_rgba(40,54,24,0.12)]" aria-hidden priority={size !== "sm"} />
      <span className={text}>
        <span className="text-ink">Jiw</span>
        <span className="relative inline-block text-[#8FA274]">
          AI
          <svg viewBox="0 0 20 20" aria-hidden className={cn("pointer-events-none absolute", spark)}>
            <path d="M10 0 C10.8 6 14 9.2 20 10 C14 10.8 10.8 14 10 20 C9.2 14 6 10.8 0 10 C6 9.2 9.2 6 10 0Z" fill="#D5BE8B" />
          </svg>
        </span>
      </span>
    </span>
  );
}
