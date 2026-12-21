"use client";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { CornerDownLeft, RefreshCw, Sparkles, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { getPlant } from "@/data/plants";
import { postApi, type ApiResult } from "@/lib/api";
import { mix, tint } from "@/lib/color";
import { useGarden } from "@/lib/garden";
import { useLang } from "@/lib/i18n";
import { localizePlant } from "@/lib/i18n/enData";
import { cn } from "@/lib/cn";

export interface CoachSuggestion {
  peringatan?: string;
  saran: string;
  pilihan?: string[];
  contohKalimat?: string;
}

const WARN_LABEL_ID: Record<string, string> = {
  toxic_positivity: "Hati-hati toxic positivity",
  menghakimi: "Terdengar menghakimi",
  terlalu_cepat_solusi: "Terlalu cepat ke solusi",
  batas_diri: "Jaga batas dirimu",
};

const WARN_LABEL_EN: Record<string, string> = {
  toxic_positivity: "Watch out for toxic positivity",
  menghakimi: "Sounds a bit judgmental",
  terlalu_cepat_solusi: "Rushing to solutions too fast",
  batas_diri: "Mind your healthy boundaries",
};

/**
 * Tanaman Kecil AI di ruang chat penolong.
 * - Tampil manis & ringkas di atas kolom ketik.
 * - Jika pengguna bingung mau membalas curhatan apa, ketuk tanaman kecil ini untuk mendapat saran + ide balasan.
 * - AI HANYA memberi saran di layar penolong — tidak pernah mengirim pesan otomatis.
 */
export function PlantCoach({
  topic,
  recent,
  draft,
  onPick,
  onCrisis,
  disabled,
  externalSuggestion,
  requestSuggestion,
}: {
  topic?: string;
  recent: { from: "seeker" | "helper"; text: string }[];
  draft: string;
  onPick: (text: string) => void;
  onCrisis?: () => void;
  disabled?: boolean;
  externalSuggestion?: CoachSuggestion | null;
  requestSuggestion?: () => Promise<ApiResult<CoachSuggestion>>;
}) {
  const { lang, isEn } = useLang();
  const WARN_LABEL = isEn ? WARN_LABEL_EN : WARN_LABEL_ID;
  const { garden } = useGarden();
  const plantCode = garden?.plantCode ?? "R-T-H-G";
  const rawPlant = getPlant(plantCode);
  const plant = rawPlant ? localizePlant(rawPlant, lang) : undefined;
  const accent = plant?.aksen ?? "#E9DDB0";
  const deep = mix(accent, "#283618", 0.56);
  const cardBg = mix(accent, "#F9F6F2", 0.87);
  const badgeBg = tint(accent, 0.52);

  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [fetched, setFetched] = useState<{ key: string; data: CoachSuggestion } | null>(null);
  const hopCtrl = useAnimationControls();
  const reqSeq = useRef(0);

  const lastMsg = recent[recent.length - 1];
  const turnKey = `${recent.length}:${lastMsg?.from ?? ""}:${lastMsg?.text ?? ""}`;
  const trimmedDraft = draft.trim();
  const currentKey = `${turnKey}|${trimmedDraft}`;

  // Tampilkan hasil terbaru yang cocok dengan percakapan saat ini (atau saran otomatis dari draf)
  const activeSuggestion: CoachSuggestion | null =
    fetched && fetched.key.startsWith(`${turnKey}|`)
      ? fetched.data
      : externalSuggestion ?? null;

  const options = (
    activeSuggestion?.pilihan?.length
      ? activeSuggestion.pilihan
      : activeSuggestion?.contohKalimat
        ? [activeSuggestion.contohKalimat]
        : []
  ).slice(0, 2);

  const fetchHelp = useCallback(async () => {
    if (disabled || recent.length === 0) return;
    const mySeq = ++reqSeq.current;
    setBusy(true);
    setFailed(false);
    void hopCtrl.start({
      y: [0, -7, 0, -3, 0],
      transition: { duration: 0.55, ease: "easeOut" },
    });

    const res = requestSuggestion
      ? await requestSuggestion()
      : await postApi<CoachSuggestion>("/api/copilot/assist", {
          topic,
          draft: trimmedDraft || undefined,
          recent: recent.slice(-8),
          lang,
        });

    if (mySeq !== reqSeq.current) return;
    setBusy(false);

    if (!res.ok) {
      if (res.status === "crisis" || res.status === "unverified") {
        setOpen(false);
        onCrisis?.();
        return;
      }
      setFailed(true);
      return;
    }

    setFetched({ key: currentKey, data: res.data });
  }, [disabled, recent, hopCtrl, requestSuggestion, topic, trimmedDraft, lang, onCrisis, currentKey]);

  function toggleOpen() {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    const hasExactCache = fetched?.key === currentKey;
    if (!hasExactCache && !busy) {
      void fetchHelp();
    }
  }

  function handlePick(kalimat: string) {
    onPick(kalimat);
    setOpen(false);
  }

  const hasWarning = !!activeSuggestion?.peringatan;

  return (
    <div className="flex flex-col gap-2">
      <AnimatePresence>
        {open && (
          <motion.aside
            key="coach-card"
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Saran Tanaman Kecil AI"
            aria-live="polite"
            className="paper-noise rounded-[22px] border border-white/90 p-3.5 shadow-lift backdrop-blur-md"
            style={{ backgroundColor: cardBg }}
          >
            {/* Kepala kartu: avatar tanaman mekar + keterangan hanya saran AI */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-white/80"
                  style={{ backgroundColor: badgeBg }}
                >
                  <PlantAvatar code={plantCode} stage={5} px={34} className="plant-idle translate-y-0.5" title={plant?.nama ?? "Tanaman AI"} />
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1 truncate text-[12.5px] font-bold leading-tight text-ink">
                    <span>{plant?.nama ?? "Chamomile"}</span>
                    <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em]" style={{ color: deep }}>
                      AI
                    </span>
                  </p>
                  <p className="mt-0.5 text-[10.5px] leading-tight text-ink/65">
                    {isEn ? "Suggestions only · never sent automatically" : "Hanya memberi saran · tidak dikirim otomatis"}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => void fetchHelp()}
                  disabled={busy}
                  aria-label={isEn ? "Get another suggestion" : "Minta saran lain"}
                  className="grid size-8 place-items-center rounded-full bg-white/75 text-ink/80 transition-colors hover:bg-white disabled:opacity-50"
                >
                  <RefreshCw size={14} strokeWidth={1.75} className={cn(busy && "animate-spin")} />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={isEn ? "Close plant suggestions" : "Tutup saran tanaman"}
                  className="grid size-8 place-items-center rounded-full bg-white/75 text-ink/80 transition-colors hover:bg-white"
                >
                  <X size={15} strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Isi saran */}
            <div className="mt-2.5">
              {busy ? (
                <div className="flex items-center gap-2 rounded-[14px] bg-white/70 px-3 py-2.5 text-[12.5px] text-ink/75">
                  <Sparkles size={14} strokeWidth={1.75} style={{ color: deep }} className="shrink-0 animate-pulse" aria-hidden />
                  <span>
                    {isEn ? "Thinking of warm reply ideas for you…" : "Sebentar ya, lagi nyusun saran balasan yang hangat…"}
                  </span>
                </div>
              ) : failed ? (
                <div className="flex items-center justify-between gap-2 rounded-[14px] bg-white/75 px-3 py-2.5">
                  <p className="text-[12px] text-ink/75">
                    {isEn ? "Your plant is taking a quick breather. Try again." : "Tanaman lagi istirahat sebentar. Coba lagi, ya."}
                  </p>
                  <button
                    type="button"
                    onClick={() => void fetchHelp()}
                    className="shrink-0 rounded-full bg-ink px-3 py-1 text-[11px] font-semibold text-paper"
                  >
                    {isEn ? "Try again" : "Coba lagi"}
                  </button>
                </div>
              ) : activeSuggestion ? (
                <div className="flex flex-col gap-2">
                  {activeSuggestion.peringatan && WARN_LABEL[activeSuggestion.peringatan] && (
                    <span className="inline-flex w-fit items-center rounded-full bg-[#F6E4D9] px-2.5 py-0.5 text-[11px] font-semibold text-[#8E4731]">
                      {WARN_LABEL[activeSuggestion.peringatan]}
                    </span>
                  )}

                  <p className="text-[13px] leading-snug text-ink">{activeSuggestion.saran}</p>

                  {options.length > 0 && (
                    <div className="mt-0.5 flex flex-col gap-1.5">
                      <p className="text-[10.5px] font-medium text-ink/60">
                        {isEn ? "Tap one to copy into the reply box (you can edit it first):" : "Ketuk untuk salin ke kolom chat (bisa diedit dulu):"}
                      </p>
                      {options.map((kalimat, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handlePick(kalimat)}
                          className="group flex items-start justify-between gap-2 rounded-[14px] border border-white bg-white/92 px-3 py-2 text-left text-[12.5px] leading-snug text-ink shadow-[0_2px_10px_rgba(40,54,24,0.04)] transition-all hover:bg-white active:scale-[0.98]"
                        >
                          <span>“{kalimat}”</span>
                          <span
                            className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold text-ink"
                            style={{ backgroundColor: badgeBg }}
                          >
                            {isEn ? "Use" : "Pakai"}
                            <CornerDownLeft size={10} strokeWidth={2} aria-hidden />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Tombol tanaman kecil mengambang manis di atas kolom ketik */}
      <div className="flex justify-end">
        <motion.button
          type="button"
          onClick={toggleOpen}
          disabled={disabled}
          aria-expanded={open}
          aria-label={isEn ? "Ask mini AI plant for reply suggestions" : "Minta saran jawaban dari tanaman kecil AI"}
          animate={hopCtrl}
          whileTap={{ scale: 0.96 }}
          className={cn(
            "relative inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/90 py-1 pl-1.5 pr-3.5 shadow-soft backdrop-blur-md transition-colors hover:bg-white disabled:opacity-50",
            hasWarning && !open && "ring-2 ring-[#C77A5C]/60"
          )}
        >
          <span
            className="relative grid size-8 shrink-0 place-items-center overflow-visible rounded-full"
            style={{ backgroundColor: badgeBg }}
          >
            <PlantAvatar code={plantCode} stage={4} px={28} className="plant-idle -translate-y-0.5" title={plant?.nama ?? "AI Plant"} />
            {hasWarning && !open && (
              <span aria-hidden className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-crisis ring-2 ring-white" />
            )}
          </span>
          <span className="flex flex-col text-left">
            <span className="flex items-center gap-1 text-[12px] font-semibold leading-tight text-ink">
              {busy
                ? isEn
                  ? "Thinking…"
                  : "Mikir saran…"
                : open
                  ? isEn
                    ? "Hide tips"
                    : "Sembunyikan saran"
                  : trimmedDraft
                    ? isEn
                      ? "Check my reply"
                      : "Cek balasanmu"
                    : isEn
                      ? "Not sure what to say?"
                      : "Bingung jawab?"}
              <Sparkles size={11} strokeWidth={1.8} style={{ color: deep }} aria-hidden />
            </span>
            <span className="text-[10px] leading-tight text-ink/60">
              {open
                ? isEn
                  ? "AI tips only"
                  : "Hanya saran AI"
                : activeSuggestion
                  ? isEn
                    ? "View AI plant tips"
                    : "Lihat saran tanaman AI"
                  : isEn
                    ? "Ask mini AI plant"
                    : "Tanya tanaman AI"}
            </span>
          </span>
        </motion.button>
      </div>
    </div>
  );
}
