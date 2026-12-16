"use client";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useCrisis } from "@/components/layout/CrisisProvider";
import { Button, SoftNotice } from "@/components/ui";
import { Logo } from "@/components/ui/Logo";
import { postApi, type FailStatus } from "@/lib/api";
import { detectCrisis } from "@/lib/crisisRadar";
import { cn } from "@/lib/cn";
import { fadeUp } from "@/lib/motion";
import { PanduanOrtu } from "./PanduanOrtu";

const WA_PENGANTAR = "Ma/Pa, aku mau cerita sesuatu yang susah aku omongin langsung. Boleh dibaca pelan-pelan ya.";

/** Jembatan Meja Makan: unek-unek → Kartu Cerita → tautan 7 hari → WhatsApp. */
export function JembatanFlow() {
  const { openCrisis } = useCrisis();
  const [teks, setTeks] = useState("");
  const [pesan, setPesan] = useState<string | null>(null);
  const [view, setView] = useState<"aku" | "ortu">("aku");
  const [busy, setBusy] = useState<null | "rapikan" | "kirim">(null);
  const [fail, setFail] = useState<FailStatus | null>(null);
  const [noLink, setNoLink] = useState(false);

  function onFail(s: FailStatus) {
    setFail(s);
    if (s === "crisis") openCrisis();
  }

  async function rapikan() {
    if (!teks.trim() || busy) return;
    if (detectCrisis(teks).flagged) return onFail("crisis");
    setBusy("rapikan");
    setFail(null);
    const res = await postApi<{ pesan: string }>("/api/jembatan", { teks });
    setBusy(null);
    if (res.ok) {
      setPesan(res.data.pesan);
      setView("aku");
      setNoLink(false);
    } else onFail(res.status);
  }

  function openWa(text: string) {
    window.location.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  async function kirim() {
    if (!pesan?.trim() || busy) return;
    if (detectCrisis(pesan).flagged) return onFail("crisis");
    setBusy("kirim");
    setFail(null);
    const res = await postApi<{ id: string }>("/api/kartu", { pesan });
    setBusy(null);
    if (res.ok) return openWa(`${WA_PENGANTAR}\n\n${window.location.origin}/kartu/${res.data.id}`);
    if (res.status === "unavailable") return setNoLink(true);
    onFail(res.status);
  }

  return (
    <>
      <PageHeader back="/" />
      <div className="flex flex-col px-5 pb-10">
        <section className="pt-6 pb-6">
          <p className="text-label text-ink/70">Keluarga</p>
          <h1 className="mt-1 text-title text-ink">Jembatan Meja Makan</h1>
          <p className="mt-2 text-body text-ink/75">Ubah unek-unek jadi pesan hangat untuk orang tua.</p>
        </section>

        <label htmlFor="unek" className="sr-only">
          Tulis apa yang ingin kamu sampaikan
        </label>
        <textarea
          id="unek"
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          maxLength={1500}
          placeholder="Tulis apa yang ingin kamu sampaikan, apa adanya."
          rows={6}
          className="glass w-full resize-none rounded-card p-5 text-body text-ink shadow-soft placeholder:text-ink/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
        />
        <Button
          size="lg"
          block
          className="mt-4"
          disabled={!teks.trim() || !!busy}
          onClick={rapikan}
          icon={<Sparkles size={18} strokeWidth={1.5} />}
        >
          {busy === "rapikan" ? "Merapikan…" : "Rapikan jadi pesan hangat"}
        </Button>

        {fail && (
          <div className="mt-4">
            <SoftNotice status={fail} onRetry={pesan ? kirim : rapikan} />
          </div>
        )}

        <AnimatePresence>
          {pesan !== null && (
            <motion.section variants={fadeUp} initial="hidden" animate="show" exit="exit" className="mt-10 flex flex-col gap-4">
              <div role="tablist" aria-label="Pratinjau" className="grid grid-cols-2 rounded-full bg-white/50 p-1">
                {(
                  [
                    ["aku", "Kartu Cerita"],
                    ["ortu", "Dilihat orang tua"],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    role="tab"
                    aria-selected={view === k}
                    onClick={() => setView(k)}
                    className={cn(
                      "min-h-10 rounded-full text-[13px] font-medium transition-colors duration-200",
                      view === k ? "bg-ink text-paper" : "text-ink/75"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <article aria-label="Kartu Cerita" className="paper-noise rounded-card-lg bg-paper p-6 shadow-lift">
                <div className="flex items-center justify-between">
                  <Logo size="sm" />
                  <span className="text-label text-ink/70">{view === "aku" ? "Boleh kamu ubah" : "Kartu Cerita"}</span>
                </div>
                {view === "aku" ? (
                  <>
                    <label htmlFor="pesan" className="sr-only">
                      Kartu Cerita (bisa diedit)
                    </label>
                    <textarea
                      id="pesan"
                      value={pesan}
                      onChange={(e) => setPesan(e.target.value)}
                      maxLength={900}
                      rows={7}
                      className="mt-4 w-full resize-none bg-transparent text-[16px] leading-[1.7] text-ink focus:outline-none"
                    />
                  </>
                ) : (
                  <p className="mt-5 whitespace-pre-line text-[16px] leading-[1.7] text-ink">{pesan}</p>
                )}
              </article>

              <AnimatePresence mode="wait">
                {view === "aku" ? (
                  <motion.div key="aku" variants={fadeUp} initial="hidden" animate="show" exit="exit" className="flex flex-col gap-3">
                    <Button size="lg" block disabled={!!busy || !pesan.trim()} onClick={kirim} icon={<MessageCircle size={18} strokeWidth={1.5} />}>
                      {busy === "kirim" ? "Menyiapkan tautan…" : "Kirim via WhatsApp"}
                    </Button>
                    {noLink && (
                      <div className="rounded-card bg-white/60 p-4 text-center">
                        <p className="text-[14px] text-ink">Tautan kartu belum bisa dibuat. Kirim teksnya langsung?</p>
                        <Button variant="secondary" size="sm" className="mt-3" onClick={() => openWa(`${WA_PENGANTAR}\n\n${pesan}`)}>
                          Kirim teks via WhatsApp
                        </Button>
                      </div>
                    )}
                    <p className="text-center text-label text-ink/70">Tautan kartu berlaku 7 hari, lalu dihapus.</p>
                  </motion.div>
                ) : (
                  <motion.div key="ortu" variants={fadeUp} initial="hidden" animate="show" exit="exit">
                    <PanduanOrtu />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
