import { Ear, HeartHandshake, Scale } from "lucide-react";
import { Card } from "@/components/ui";
import { panduanOrangTua } from "@/data/features";

const icons = [Ear, Scale, HeartHandshake];

/** "3 Panduan Respon Bijak" untuk orang tua. */
export function PanduanOrtu() {
  return (
    <Card tone="sage" className="flex flex-col gap-4">
      <p className="text-[15px] font-semibold text-ink">3 Panduan Respon Bijak</p>
      <ol className="flex flex-col gap-3">
        {panduanOrangTua.map((p, i) => {
          const Icon = icons[i];
          return (
            <li key={p.judul} className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/70">
                <Icon size={17} strokeWidth={1.5} aria-hidden />
              </span>
              <span>
                <span className="block text-[14px] font-semibold text-ink">{p.judul}</span>
                <span className="block text-[14px] text-ink/75">{p.isi}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
