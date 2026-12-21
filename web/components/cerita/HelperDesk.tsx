"use client";
import { motion } from "framer-motion";
import { Droplets, HeartHandshake, LogOut, Moon, Sparkles, Sprout } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { MagicLogin } from "@/components/auth/MagicLogin";
import { PageHeader } from "@/components/layout/PageHeader";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { Button, Card, Chip, SoftNotice } from "@/components/ui";
import { CERITA_TOPICS, type CeritaTopic } from "@/data/cerita";
import { apiUrl, getApi, postApi, type FailStatus } from "@/lib/api";
import { fadeUp } from "@/lib/motion";
import { pullGarden, syncGarden, useGarden } from "@/lib/garden";
import { useLang } from "@/lib/i18n";
import { localizeCeritaTopic } from "@/lib/i18n/enData";
import { piketLabel } from "@/lib/piket";
import { accessToken, supabaseBrowser } from "@/lib/supabaseClient";
import { ChatRoom, type EndReason } from "./ChatRoom";
import { PrototypeChatRoom } from "./PrototypeChatRoom";

interface Me {
  certified: boolean;
  resting?: boolean;
  stage?: number;
  open: boolean;
  label: string;
  email?: string;
}
interface DutySession {
  id: string;
  topic: string;
  channel: string;
  matchedAt: string;
  key: string;
}

type View =
  | { kind: "loading" }
  | { kind: "prototype" }
  | { kind: "login" }
  | { kind: "fail"; status: FailStatus }
  | { kind: "me"; me: Me };

/**
 * Meja Penjaga Sebaya:
 * - Mode Supabase aktif: login (magic link), gerbang tahap Tanaman Muda, piket realtime + Tanaman Kecil AI.
 * - Mode Prototipe (tanpa Supabase): terbuka 24 jam langsung dicoba menjawab curhatan dengan bantuan Tanaman Kecil AI.
 */
export function HelperDesk() {
  const { lang, isEn } = useLang();
  const { garden } = useGarden();
  const [view, setView] = useState<View>({ kind: "loading" });
  const [onDuty, setOnDuty] = useState(false);
  const [session, setSession] = useState<DutySession | null>(null);
  const [demoTopic, setDemoTopic] = useState<CeritaTopic>(CERITA_TOPICS[0]);
  const [demoActive, setDemoActive] = useState<CeritaTopic | null>(null);
  const [lastEnd, setLastEnd] = useState<EndReason | null>(null);
  const [dutyFail, setDutyFail] = useState<FailStatus | null>(null);
  const dutyRef = useRef(false);

  const loadMe = useCallback(async () => {
    const sb = supabaseBrowser();
    if (!sb) return setView({ kind: "prototype" });
    const token = await accessToken();
    if (!token) return setView({ kind: "login" });
    await syncGarden(); // unggah progres kebun di perangkat sebelum gerbang diperiksa
    const res = await getApi<Me>("/api/copilot/me", token);
    if (!res.ok) return setView(res.status === "unauthorized" ? { kind: "login" } : { kind: "fail", status: res.status });
    setView({ kind: "me", me: res.data });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadMe();
    const sb = supabaseBrowser();
    const sub = sb?.auth.onAuthStateChange(() => void loadMe());
    return () => sub?.data.subscription.unsubscribe();
  }, [loadMe]);

  // piket: perbarui kehadiran & ambil antrean tiap ±5 detik (mode Supabase)
  useEffect(() => {
    dutyRef.current = onDuty;
    if (!onDuty || session) return;
    let alive = true;
    const tick = async () => {
      const res = await postApi<{ session: DutySession | null }>("/api/copilot/duty", {}, await accessToken());
      if (!alive) return;
      if (!res.ok) {
        setOnDuty(false);
        if (res.status === "resting" || res.status === "not_certified") return void loadMe();
        setDutyFail(res.status);
        return;
      }
      setDutyFail(null);
      if (res.data.session) setSession(res.data.session);
    };
    void tick();
    const t = window.setInterval(tick, 5000);
    return () => {
      alive = false;
      window.clearInterval(t);
    };
  }, [onDuty, session, loadMe]);

  // keluar piket saat halaman ditutup
  useEffect(() => {
    const leave = async () => {
      if (!dutyRef.current) return;
      const token = await accessToken();
      void fetch(apiUrl("/api/copilot/duty"), { method: "DELETE", headers: token ? { authorization: `Bearer ${token}` } : {}, keepalive: true });
    };
    window.addEventListener("pagehide", leave);
    return () => window.removeEventListener("pagehide", leave);
  }, []);

  async function stopDuty() {
    setOnDuty(false);
    const token = await accessToken();
    await fetch(apiUrl("/api/copilot/duty"), { method: "DELETE", headers: token ? { authorization: `Bearer ${token}` } : {} });
  }

  async function signOut() {
    await stopDuty();
    await supabaseBrowser()?.auth.signOut();
    setView({ kind: "login" });
  }

  if (demoActive)
    return (
      <PrototypeChatRoom
        role="helper"
        topic={demoActive}
        onEnded={(reason) => {
          setDemoActive(null);
          setLastEnd(reason);
        }}
      />
    );

  if (session)
    return (
      <ChatRoom
        role="helper"
        sessionKey={session.key}
        channel={session.channel}
        matchedAt={session.matchedAt}
        topic={session.topic}
        onEnded={(reason) => {
          setSession(null);
          setLastEnd(reason);
          setOnDuty(false);
          void pullGarden();
        }}
      />
    );

  const plantCode = garden?.plantCode ?? "R-T-H-G";

  return (
    <>
      <PageHeader back="/cerita" />
      <div className="flex flex-1 flex-col px-5 pb-8">
        <section className="pt-6 pb-6">
          <p className="text-label text-ink/70">{isEn ? "Peer Guard Mode" : "Mode Penjaga Sebaya"}</p>
          <h1 className="mt-1 text-title text-ink">{isEn ? "Helper Desk" : "Meja Penolong"}</h1>
          <p className="mt-2 text-body text-ink/75">
            {view.kind === "prototype"
              ? isEn
                ? "Try responding to a peer's story right away. If you're unsure what to say, tap the mini AI plant for suggestions."
                : "Coba langsung menjawab curhatan teman. Kalau bingung membalas, ketuk tanaman kecil AI untuk minta saran."
              : isEn
                ? "Open to helpers whose plant has reached the Young Plant stage."
                : "Terbuka untuk penolong yang tanamannya sudah sampai tahap Tanaman Muda."}
          </p>
        </section>

        <motion.div variants={fadeUp} initial="hidden" animate="show" className="flex flex-col gap-5">
          {view.kind === "loading" && <Card className="h-32 animate-pulse" aria-label={isEn ? "Loading" : "Memuat"} />}
          {view.kind === "fail" && <SoftNotice status={view.status} onRetry={loadMe} />}

          {view.kind === "prototype" && (
            <>
              <Card className="flex items-center gap-3.5">
                <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-sage/35">
                  <PlantAvatar code={plantCode} stage={4} px={38} className="plant-idle -translate-y-0.5" title="Mini AI plant" />
                  <span className="absolute right-0.5 top-0.5 size-2.5 rounded-full bg-sage ring-2 ring-paper" />
                </span>
                <div>
                  <p className="flex items-center gap-1.5 text-[15px] font-semibold text-ink">
                    <span>{isEn ? "Ready to try · Open 24/7 · Prototype" : `Siap dicoba · ${piketLabel()}`}</span>
                  </p>
                  <p className="mt-0.5 flex items-start gap-1 text-label text-ink/70">
                    <Sparkles size={12} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden />
                    <span>
                      {isEn
                        ? "Your mini AI plant only whispers suggestions on your screen"
                        : "Tanaman kecil AI hanya memberi saran di layarmu"}
                    </span>
                  </p>
                </div>
              </Card>

              <div>
                <p className="mb-3 text-[15px] font-semibold text-ink">
                  {isEn ? "Choose a story topic to practice" : "Pilih topik curhatan untuk dicoba"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {CERITA_TOPICS.map((t) => (
                    <Chip key={t} as="button" active={demoTopic === t} onClick={() => setDemoTopic(t)}>
                      {localizeCeritaTopic(t, lang)}
                    </Chip>
                  ))}
                </div>
              </div>

              {lastEnd && (
                <p role="status" className="text-center text-label text-ink/70">
                  {lastEnd === "crisis"
                    ? isEn
                      ? "Last session was paused by Crisis Radar. Take a short breather."
                      : "Sesi terakhir dijeda oleh Radar Krisis. Ambil jeda dulu, ya."
                    : isEn
                      ? "Last session ended. Chat history has been cleared."
                      : "Sesi terakhir selesai. Isi obrolan sudah dihapus."}
                </p>
              )}

              <Button size="lg" block onClick={() => setDemoActive(demoTopic)}>
                {isEn ? "Start answering a story" : "Mulai jawab curhatan"}
              </Button>
              <p className="-mt-2 text-center text-label text-ink/70">
                {isEn
                  ? "The mini AI plant never replies on its own—you always choose and edit your own words."
                  : "Tanaman kecil AI tidak pernah mengirim balasan sendiri — kamu tetap yang memilih dan mengedit jawabannya."}
              </p>
            </>
          )}

          {view.kind === "login" && (
            <Card className="flex flex-col gap-3">
              <MagicLogin redirectPath="/cerita/penolong" note="Masuk dengan email. Kebun di perangkat ini akan digabung ke akunmu." />
            </Card>
          )}

          {view.kind === "me" && !view.me.certified && (
            <Card className="flex flex-col items-center gap-3 py-8 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-white/70">
                <Sprout size={24} strokeWidth={1.5} aria-hidden />
              </span>
              <p className="text-subtitle text-ink">Belum sampai Tanaman Muda</p>
              <p className="text-body text-ink/75">
                Tumbuhkan tanamanmu di Lab sampai tahap Tanaman Muda: lulus skenario blind spot-mu dengan skor minimal 80.
              </p>
              <Button href="/kebun" size="md">
                Lihat Kebunku
              </Button>
            </Card>
          )}

          {view.kind === "me" && view.me.certified && view.me.resting && (
            <Card tone="sage" className="flex flex-col gap-3">
              <p className="text-[15px] font-semibold text-ink">Tanamanmu sedang istirahat. Siram lagi lewat satu sesi singkat, yuk.</p>
              <p className="text-[14px] text-ink/80">Mode Penolong dijeda sampai 1 Sesi Penyegaran selesai.</p>
              <Button href="/lab/penyegaran" icon={<Droplets size={18} strokeWidth={1.5} />}>
                Siram tanamanmu
              </Button>
            </Card>
          )}

          {view.kind === "me" && view.me.certified && !view.me.resting && !view.me.open && (
            <Card className="flex flex-col items-center gap-3 py-8 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-white/70">
                <Moon size={24} strokeWidth={1.5} aria-hidden />
              </span>
              <p className="text-subtitle text-ink">Di luar jam piket</p>
              <p className="text-body text-ink/75">Piket buka pukul {view.me.label}.</p>
            </Card>
          )}

          {view.kind === "me" && view.me.certified && !view.me.resting && view.me.open && (
            <>
              <Card className="flex items-center gap-4">
                <span className="relative grid size-11 place-items-center rounded-full bg-sage/40">
                  <HeartHandshake size={20} strokeWidth={1.5} aria-hidden />
                  {onDuty && <span className="absolute right-0.5 top-0.5 size-2.5 rounded-full bg-sage ring-2 ring-paper" />}
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-ink">{onDuty ? "Kamu sedang piket" : "Siap piket?"}</p>
                  <p className="text-label text-ink/70" aria-live="polite">
                    {onDuty ? "Menunggu pencari cerita berikutnya…" : view.me.label}
                  </p>
                </div>
              </Card>
              {lastEnd && !onDuty && (
                <p role="status" className="text-center text-label text-ink/70">
                  {lastEnd === "crisis"
                    ? "Sesi terakhir dihentikan oleh Radar Krisis. Pencari cerita sudah menerima Kartu Krisis. Ambil jeda dulu, ya."
                    : "Sesi terakhir selesai. Isi obrolan sudah dihapus."}
                </p>
              )}
              {dutyFail && <SoftNotice status={dutyFail} />}
              {onDuty ? (
                <Button variant="secondary" size="lg" block onClick={stopDuty}>
                  Selesai piket
                </Button>
              ) : (
                <Button size="lg" block onClick={() => setOnDuty(true)}>
                  Mulai piket
                </Button>
              )}
              <p className="text-center text-label text-ink/70">
                Tanaman kecil AI hanya terlihat di layarmu dan tidak pernah mengirim pesan ke pencari cerita.
              </p>
            </>
          )}

          {view.kind === "me" && (
            <button
              type="button"
              onClick={signOut}
              className="mx-auto inline-flex min-h-11 items-center gap-1.5 text-label text-ink/70 underline-offset-2 hover:underline"
            >
              <LogOut size={14} strokeWidth={1.5} aria-hidden /> Keluar ({view.me.email})
            </button>
          )}
        </motion.div>
      </div>
    </>
  );
}
