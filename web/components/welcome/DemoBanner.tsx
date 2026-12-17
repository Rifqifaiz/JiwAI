"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FlaskConical } from "lucide-react";
import { endDemo, isDemo } from "@/lib/welcome";

/** Pita kecil saat akun demo aktif, dengan tombol keluar. */
export function DemoBanner() {
  const router = useRouter();
  const [on, setOn] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- baca localStorage setelah hidrasi
  useEffect(() => setOn(isDemo()), []);
  if (!on) return null;
  return (
    <div role="status" className="mx-5 mt-2 flex items-center gap-2 rounded-full bg-white/65 py-1.5 pl-4 pr-1.5 text-[13px] text-ink shadow-soft">
      <FlaskConical size={15} strokeWidth={1.5} aria-hidden className="shrink-0" />
      <span className="flex-1">Kamu memakai akun demo</span>
      <button
        type="button"
        onClick={() => {
          endDemo();
          router.push("/mulai");
        }}
        className="min-h-9 rounded-full bg-ink px-3 text-[12.5px] font-semibold text-paper"
      >
        Keluar demo
      </button>
    </div>
  );
}
