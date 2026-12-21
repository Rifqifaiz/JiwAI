"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Info } from "lucide-react";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { localizeCodeLegend } from "@/lib/i18n/enData";

/** Tooltip kecil: arti tiap huruf pada kode tanaman. */
export function CodeLegend({ code }: { code: string }) {
  const { lang, isEn } = useLang();
  const legend = localizeCodeLegend(lang);
  const [open, setOpen] = useState(false);
  const letters = code.split("-");

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-label text-ink/75 hover:bg-ink/5"
      >
        <Info size={14} strokeWidth={1.5} aria-hidden />
        {isEn ? `What does ${code} mean?` : `Apa arti kode ${code}?`}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="grid w-full grid-cols-4 gap-2 overflow-hidden"
          >
            {legend.map((l, i) => {
              const h = letters[i] as keyof typeof l.huruf;
              return (
                <li key={l.sumbu} className="rounded-[14px] bg-white/55 px-1 py-2 text-center">
                  <p className="text-[18px] font-bold text-ink">{h}</p>
                  <p className="text-[11px] font-medium text-ink">{l.huruf[h]}</p>
                  <p className="text-[10.5px] text-ink/70">{l.sumbu}</p>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
