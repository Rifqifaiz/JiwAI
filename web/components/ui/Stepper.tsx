import { cn } from "@/lib/cn";

/** Titik langkah kecil (mis. Ruang Reda 4 langkah). */
export function Stepper({ total, current }: { total: number; current: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label={`Langkah ${current} dari ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <li
          key={i}
          className={cn(
            "h-1.5 rounded-full transition-all duration-300 ease-calm",
            i + 1 === current ? "w-6 bg-ink" : i + 1 < current ? "w-1.5 bg-sage" : "w-1.5 bg-ink/15"
          )}
        />
      ))}
    </ol>
  );
}
