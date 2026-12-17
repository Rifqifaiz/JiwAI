import { ImageResponse } from "next/og";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { getPlant, plants } from "@/data/plants";

export const alt = "Kartu tanaman JiwAI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return plants.map((c) => ({ kode: c.code }));
}

/** Pratinjau tautan (WhatsApp, X, dsb.) per kode: tanaman tahap Tanaman Muda sebagai potensi. */
export default async function Image({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  const c = getPlant(decodeURIComponent(kode)) ?? plants[0];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: "0 88px",
          background: "linear-gradient(160deg, #F9F6F2 0%, #E6DFD3 55%, #A3B18A 100%)",
          color: "#283618",
        }}
      >
        <div style={{ display: "flex", width: 340, height: 420, alignItems: "center", justifyContent: "center", borderRadius: 48, background: "rgba(255,255,255,0.55)" }}>
          <PlantAvatar code={c.code} stage={4} px={280} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 28, opacity: 0.7, letterSpacing: 6 }}>{c.code}</div>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, marginTop: 8 }}>{c.nama}</div>
          <div style={{ fontSize: 36, marginTop: 12, opacity: 0.85 }}>{c.julukan}</div>
          <div style={{ display: "flex", marginTop: 18 }}>
            <div style={{ fontSize: 24, padding: "6px 18px", borderRadius: 999, background: "#283618", color: "#F9F6F2" }}>Potensi: Tanaman Muda</div>
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 22 }}>
            {c.hashtag.map((h) => (
              <div key={h} style={{ fontSize: 24, padding: "8px 18px", borderRadius: 999, background: "rgba(255,255,255,0.7)" }}>
                {h}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 26, marginTop: 34, opacity: 0.7 }}>Tumbuhkan tanamanmu di JiwAI</div>
        </div>
      </div>
    ),
    size
  );
}
