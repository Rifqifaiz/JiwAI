"use client";
import { useLang } from "@/lib/i18n";

/** Slider 1–10 "Seberapa tegang kamu sekarang?" (opsional, anonim). */
export function TensionSlider({ value, onChange, label }: { value: number | null; onChange: (v: number) => void; label: string }) {
  const { isEn } = useLang();
  return (
    <div className="w-full rounded-card bg-white/50 px-5 py-4 text-left">
      <div className="flex items-baseline justify-between">
        <label htmlFor="tegang" className="text-[14px] font-medium text-ink">
          {label}
        </label>
        <span className="text-label tabular-nums text-ink/75">{value ?? "–"}/10</span>
      </div>
      <input
        id="tegang"
        type="range"
        min={1}
        max={10}
        step={1}
        value={value ?? 5}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 h-11 w-full cursor-pointer accent-[#283618]"
      />
      <div className="flex justify-between text-label text-ink/70">
        <span>{isEn ? "Calm" : "Tenang"}</span>
        <span>{isEn ? "Very tense" : "Tegang sekali"}</span>
      </div>
    </div>
  );
}
