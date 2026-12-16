import { ImageResponse } from "next/og";
import { CharacterAvatar } from "@/components/character/CharacterAvatar";
import { characters, getCharacter } from "@/data/characters";

export const alt = "Kartu karakter JiwAI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return characters.map((c) => ({ kode: c.code }));
}

/** Pratinjau tautan (WhatsApp, X, dsb.) per kode karakter. */
export default async function Image({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  const c = getCharacter(decodeURIComponent(kode)) ?? characters[0];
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
        <div style={{ display: "flex", width: 340, height: 400, alignItems: "center", justifyContent: "center", borderRadius: 48, background: "rgba(255,255,255,0.55)" }}>
          <CharacterAvatar code={c.code} px={260} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 30, opacity: 0.7, letterSpacing: 6 }}>{c.code}</div>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, marginTop: 8 }}>{c.nama}</div>
          <div style={{ fontSize: 36, marginTop: 14, opacity: 0.85 }}>{c.julukan}</div>
          <div style={{ display: "flex", gap: 14, marginTop: 30 }}>
            {c.hashtag.map((h) => (
              <div key={h} style={{ fontSize: 26, padding: "8px 20px", borderRadius: 999, background: "rgba(255,255,255,0.7)" }}>
                {h}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 26, marginTop: 44, opacity: 0.7 }}>Temukan karaktermu di JiwAI</div>
        </div>
      </div>
    ),
    size
  );
}
