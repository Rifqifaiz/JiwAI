"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Smartphone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { readJSON, writeJSON } from "@/lib/storage";
import { fadeUp } from "@/lib/motion";
import { useLang } from "@/lib/i18n";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const KEY = "jiwai:install-hint-ditutup";

/** Ajakan halus "Simpan JiwAI di layar utama" (muncul setelah melihat hasil kuis). */
export function InstallHint() {
  const { isEn } = useLang();
  const [evt, setEvt] = useState<BeforeInstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone || readJSON(KEY, false)) return;

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const t = window.setTimeout(() => {
      if (isIos) {
        setIos(true);
        setShow(true);
      }
    }, 1500);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BeforeInstallPromptEvent);
      setShow(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  function close() {
    setShow(false);
    writeJSON(KEY, true);
  }

  async function install() {
    if (!evt) return;
    await evt.prompt();
    await evt.userChoice;
    close();
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          exit="exit"
          className="glass flex items-center gap-3 rounded-card p-4 shadow-soft"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sage/35">
            <Smartphone size={18} strokeWidth={1.5} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold text-ink">
              {isEn ? "Add JiwAI to Home Screen" : "Simpan JiwAI di layar utama"}
            </p>
            <p className="text-label text-ink/75">
              {ios
                ? isEn
                  ? "Tap Share, then “Add to Home Screen”."
                  : "Ketuk Bagikan, lalu “Tambah ke Layar Utama”."
                : isEn
                  ? "Open faster, even offline."
                  : "Buka lebih cepat, bahkan saat offline."}
            </p>
          </div>
          {!ios && evt && (
            <button
              type="button"
              onClick={install}
              className="min-h-11 rounded-full bg-ink px-4 text-[13px] font-semibold text-paper"
            >
              {isEn ? "Install" : "Simpan"}
            </button>
          )}
          <button
            type="button"
            aria-label={isEn ? "Close" : "Tutup"}
            onClick={close}
            className="-mr-2 grid size-11 place-items-center rounded-full text-ink/70 hover:bg-ink/5"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
