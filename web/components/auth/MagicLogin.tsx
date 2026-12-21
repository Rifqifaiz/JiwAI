"use client";
import { Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { supabaseBrowser } from "@/lib/supabaseClient";

/** Masuk dengan magic link email (khusus penolong). */
export function MagicLogin({ redirectPath, note }: { redirectPath: string; note?: string }) {
  const { isEn } = useLang();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "off">("idle");

  async function send() {
    const sb = supabaseBrowser();
    if (!sb) return setState("off");
    setState("sending");
    const { error } = await sb.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}${redirectPath}` },
    });
    setState(error ? "error" : "sent");
  }

  if (state === "sent")
    return (
      <p role="status" className="rounded-card bg-white/60 p-4 text-center text-[14px] text-ink">
        {isEn
          ? `A sign-in link has been sent to ${email}. Open it on this device.`
          : `Tautan masuk sudah dikirim ke ${email}. Buka dari perangkat ini, ya.`}
      </p>
    );

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (email.includes("@")) void send();
      }}
    >
      {note && <p className="text-[14px] text-ink/75">{note}</p>}
      <label htmlFor="email" className="sr-only">
        Email
      </label>
      <input
        id="email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={isEn ? "you@university.edu" : "email@kampus.ac.id"}
        className="min-h-12 rounded-full bg-white/75 px-5 text-body text-ink shadow-soft placeholder:text-ink/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
      />
      <Button type="submit" block disabled={state === "sending"} icon={<Mail size={18} strokeWidth={1.5} />}>
        {state === "sending"
          ? isEn
            ? "Sending…"
            : "Mengirim…"
          : isEn
            ? "Send magic sign-in link"
            : "Kirim tautan masuk"}
      </Button>
      {state === "error" && (
        <p className="text-center text-label text-ink/75">
          {isEn ? "That didn't go through. Please try again." : "Belum berhasil. Coba sekali lagi, ya."}
        </p>
      )}
      {state === "off" && (
        <p className="text-center text-label text-ink/75">
          {isEn ? "Sign-in isn't enabled on this server yet. Feel free to explore without an account." : "Login belum aktif di server ini. Coba mulai tanpa akun dulu, ya."}
        </p>
      )}
    </form>
  );
}
