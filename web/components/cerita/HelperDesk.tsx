"use client";
import { motion } from "framer-motion";
import { Droplets, HeartHandshake, LogOut, Moon, Sprout } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { MagicLogin } from "@/components/auth/MagicLogin";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, Card, SoftNotice } from "@/components/ui";
import { apiUrl, getApi, postApi, type FailStatus } from "@/lib/api";
import { fadeUp } from "@/lib/motion";
import { pullGarden, syncGarden } from "@/lib/garden";
import { accessToken, supabaseBrowser } from "@/lib/supabaseClient";
import { ChatRoom, type EndReason } from "./ChatRoom";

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
  | { kind: "off" }
  | { kind: "login" }
  | { kind: "fail"; status: FailStatus }
  | { kind: "me"; me: Me };

/**
 * Meja Penjaga Sebaya: masuk (magic link), gerbang tahap Tanaman Muda (dijeda saat tanaman istirahat),
 * piket, sesi chat + Bisikan Pelatih. Selesai sesi → kebun diperbarui (syarat tahap Mekar).
 */
export function HelperDesk() {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [onDuty, setOnDuty] = useState(false);
  const [session, setSession] = useState<DutySession | null>(null);
  const [lastEnd, setLastEnd] = useState<EndReason | null>(null);
  const [dutyFail, setDutyFail] = useState<FailStatus | null>(null);
  const dutyRef = useRef(false);

  const loadMe = useCallback(async () => {
    const sb = supabaseBrowser();
    if (!sb) return setView({ kind: "off" });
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

  // piket: perbarui kehadiran & ambil antrean tiap ±5 detik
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

  return (
    <>
      <PageHeader back="/cerita" />
      <div className="flex flex-1 flex-col px-5 pb-8">
        <section className="pt-6 pb-6">
          <p className="text-label text-ink/70">Khusus Penjaga Sebaya</p>
          <h1 className="mt-1 text-title text-ink">Meja Penolong</h1>
          <p className="mt-2 text-body text-ink/75">Terbuka untuk penolong yang tanamannya sudah sampai tahap Tanaman Muda.</p>
        </section>

        <motion.div variants={fadeUp} initial="hidden" animate="show" className="flex flex-col gap-4">
          {view.kind === "loading" && <Card className="h-32 animate-pulse" aria-label="Memuat" />}
          {view.kind === "off" && <SoftNotice status="unavailable" />}
          {view.kind === "fail" && <SoftNotice status={view.status} onRetry={loadMe} />}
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
                    {onDuty ? "Menunggu pencari cerita berikutnya…" : `Jam piket ${view.me.label}`}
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
                Bisikan Pelatih (AI) hanya terlihat olehmu dan tidak pernah mengirim pesan ke pencari cerita.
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
