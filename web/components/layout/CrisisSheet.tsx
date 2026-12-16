"use client";
import { ChevronRight, Phone, School } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { kontakKrisis } from "@/data/features";

export function CrisisSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Kartu Krisis">
      <h2 className="text-title text-ink">Kamu nggak sendirian.</h2>
      <p className="mt-2 text-body text-ink/70">Hubungi bantuan sekarang. Satu sentuhan saja.</p>
      <ul className="mt-6 flex flex-col gap-3">
        {kontakKrisis.map((k, i) => {
          const Icon = i === 3 ? School : Phone;
          return (
            <li key={k.nama}>
              <a
                href={k.href}
                className="flex min-h-16 items-center gap-4 rounded-card bg-white/80 px-4 py-3 shadow-soft transition-colors hover:bg-white"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-crisis/10">
                  <Icon size={20} strokeWidth={1.5} className="text-crisis" aria-hidden />
                </span>
                <span className="flex-1">
                  <span className="block text-[16px] font-semibold text-ink">{k.nama}</span>
                  <span className="block text-label text-ink/70">{k.detail}</span>
                </span>
                <ChevronRight size={18} strokeWidth={1.5} className="text-ink/50" aria-hidden />
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-center text-label text-ink/70">Gratis dan rahasia. Kamu boleh menelepon kapan saja.</p>
    </Sheet>
  );
}
