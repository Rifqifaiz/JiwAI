import Image from "next/image";
import mark from "@/assets/brand/jiwai-mark.png";
import { cn } from "@/lib/cn";

/** Logo JiwAI: dua pot bergandengan + tulisan "Jiw" hijau tua dan "AI" sage. */
export function Logo({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const px = size === "sm" ? 28 : size === "md" ? 32 : 44;
  const text = size === "sm" ? "text-[15px]" : size === "md" ? "text-[20px]" : "text-[28px]";
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-extrabold tracking-[-0.03em]", className)}>
      <Image src={mark} alt="" width={px} height={px} className="rounded-[28%] shadow-[0_1px_3px_rgba(40,54,24,0.12)]" aria-hidden priority={size !== "sm"} />
      <span className={text}>
        <span className="text-ink">Jiw</span>
        <span className="text-[#8FA274]">AI</span>
      </span>
    </span>
  );
}
