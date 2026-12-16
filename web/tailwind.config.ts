import type { Config } from "tailwindcss";

/**
 * Design token JiwAI.
 * Dibaca oleh Tailwind v4 lewat `@config` di app/globals.css.
 * Ubah warna, font, radius, dan bayangan di sini saja.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F9F6F2", // krem terang (atas gradasi)
        sand: "#E6DFD3", // krem tengah
        sage: "#A3B18A", // aksen, tombol, indikator aktif
        ink: "#283618", // teks utama
        crisis: "#B5654A", // HANYA untuk Kartu Krisis
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      fontSize: {
        display: ["2.25rem", { lineHeight: "1.12", letterSpacing: "-0.025em", fontWeight: "700" }],
        title: ["1.75rem", { lineHeight: "1.18", letterSpacing: "-0.02em", fontWeight: "650" }],
        subtitle: ["1.1875rem", { lineHeight: "1.4", letterSpacing: "-0.01em", fontWeight: "600" }],
        body: ["0.9375rem", { lineHeight: "1.6" }],
        label: ["0.75rem", { lineHeight: "1.4" }],
      },
      borderRadius: {
        card: "22px",
        "card-lg": "24px",
      },
      boxShadow: {
        soft: "0 8px 24px rgba(40,54,24,0.06)",
        lift: "0 12px 32px rgba(40,54,24,0.09)",
      },
      backgroundImage: {
        "jiwai-gradient": "linear-gradient(165deg, #F9F6F2 0%, #E6DFD3 55%, #A3B18A 100%)",
        "reda-gradient": "linear-gradient(180deg, #F9F6F2 0%, #EEE9E0 60%, #D3D7C3 100%)",
      },
      maxWidth: {
        phone: "430px",
      },
      transitionTimingFunction: {
        calm: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
};

export default config;
