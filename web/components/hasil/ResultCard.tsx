import type { Ref } from "react";
import { plantMap } from "@/data/plants";
import { resilienceScore, salingMelengkapi, temanSeirama } from "@/lib/quiz/score";
import { mix, tint } from "@/lib/color";
import type { Stage } from "@/lib/growth";
import type { Lang } from "@/lib/i18n";
import { localizeCodeLegend, localizeDimensions, localizePlant, localizeStageLabel, localizeStageName } from "@/lib/i18n/enData";
import type { Plant, PlantCode, QuizResult, RadarScores } from "@/lib/types";
import { Logo } from "@/components/ui/Logo";
import { PlantAvatar } from "@/components/plants/PlantAvatar";

type Biome = "moon" | "dune" | "forest" | "meadow";

function biomeOf(code: PlantCode): Biome {
  if (code === "R-T-J-U" || code === "R-T-H-U") return "moon"; // Melati, Lavender
  if (code === "L-S-J-U" || code === "L-T-J-G" || code === "L-S-H-U" || code === "R-T-J-G") return "dune"; // Kaktus, Sukulen, Lidah Buaya, Lidah Mertua
  if (code === "L-T-H-U" || code === "L-T-H-G" || code === "L-S-H-G" || code === "R-S-H-U" || code === "L-S-J-G") return "forest"; // Lumut, Pakis, Monstera, Sirih Gading, Bambu
  return "meadow"; // Chamomile, Bunga Matahari, Putri Malu, Mint, Rosemary
}

/**
 * Kartu hasil 9:16 bergaya poster kolektor botani untuk Instagram Story (1080×1920 PNG).
 * Menampilkan diorama habitat sesuai karakter tanaman, 4 sumbu tipe, diagram radar heksagonal
 * 6 kompetensi psikologis (PFA WHO, IRI Davis, Dukungan Sosial), catatan bento, dan ekosistem kebun.
 */
export function ResultCard({
  plant: rawPlant,
  result,
  userStage = 1,
  avatarStage = 5,
  resting,
  lang = "id",
  id = "kartu-hasil",
  ref,
}: {
  plant: Plant;
  result: QuizResult;
  /** Tahap pengguna di Kebun. */
  userStage?: Stage;
  /** Tahap ilustrasi (default 5 = potensi mekar di kartu hasil kuis; di Kebunku = tahap pengguna). */
  avatarStage?: Stage;
  resting?: boolean;
  lang?: Lang;
  id?: string;
  ref?: Ref<HTMLElement>;
}) {
  const isEn = lang === "en";
  const c = localizePlant(rawPlant, lang);
  const dims = localizeDimensions(lang);
  const legend = localizeCodeLegend(lang);
  const potensi = avatarStage >= 4 && userStage < avatarStage;
  const a = c.aksen;
  const deep = mix(a, "#283618", 0.62);
  const bar = mix(a, "#283618", 0.42);
  const paperTop = mix(a, "#FAF8F3", 0.87);
  const paperBottom = mix(a, "#EAE3D5", 0.74);
  const pillTint = tint(a, 0.55);

  const resilience = result.bateraiEmpati > 0 ? resilienceScore(result.radar) : result.bateraiEmpati;
  const topDim = [...dims].sort((x, y) => result.radar[y.key] - result.radar[x.key])[0];
  const letters = c.code.split("-");

  const neighbors = [
    ...temanSeirama(c.code).map((k) => ({ k, rel: isEn ? "In Sync" : "Seirama" })),
    ...salingMelengkapi(c.code).map((k) => ({ k, rel: isEn ? "Balanced" : "Melengkapi" })),
  ];

  return (
    <article
      ref={ref}
      id={id}
      aria-label={`${isEn ? "Helping Style Card" : "Kartu Gaya Menolong"}: ${c.nama}, ${localizeStageLabel(userStage, lang)}`}
      className="paper-noise relative flex aspect-[9/16] w-full flex-col justify-between overflow-hidden rounded-[26px] px-3.5 pb-2.5 pt-3 shadow-lift"
      style={{ background: `linear-gradient(175deg, ${paperTop} 0%, ${paperBottom} 100%)` }}
    >
      {/* Bingkai ganda tipis ala kartu spesimen botani */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[6px] rounded-[21px] border"
        style={{ borderColor: tint(deep, 0.6) }}
      />

      {/* 1. Kepala: Logo + Kode Tipe */}
      <div className="relative flex items-center justify-between px-0.5">
        <Logo size="sm" />
        <div className="flex items-center gap-1.5">
          <span className="text-[8.5px] font-semibold uppercase tracking-[0.12em] text-ink/60">
            {isEn ? "PFA Profile" : "Profil P3LP"}
          </span>
          <span
            className="rounded-full border bg-white/82 px-2.5 py-[2px] text-[10px] font-bold tracking-[0.15em] text-ink"
            style={{ borderColor: tint(deep, 0.45) }}
          >
            {c.code}
          </span>
        </div>
      </div>

      {/* 2. Diorama Habitat Tanaman + Identitas + 4 Sumbu */}
      <div className="relative flex flex-col">
        <div className="relative h-[118px] w-full overflow-hidden rounded-[18px] border border-white/85">
          <HabitatBackdrop gradId={`sky-${id}`} biome={biomeOf(c.code)} accent={a} deep={deep} resting={resting} />

          {/* Label tahap & kekuatan utama di sudut langit diorama */}
          <div className="relative z-10 flex items-center justify-between px-2.5 pt-2">
            <span className="rounded-full bg-ink/90 px-2.5 py-[2px] text-[8.5px] font-semibold tracking-[0.02em] text-paper">
              {potensi ? (isEn ? "Bloom Potential" : "Potensi Mekar") : localizeStageName(Math.max(1, userStage) as Exclude<Stage, 0>, lang)}
            </span>
            <span className="rounded-full border border-white/85 bg-white/88 px-2.5 py-[2px] text-[8.5px] font-semibold text-ink">
              {isEn ? `Top: ${topDim.short}` : `Unggul: ${topDim.short}`}
            </span>
          </div>

          {/* Karakter berdiri tepat di atas bukit depan */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[4px] flex justify-center">
            <PlantAvatar code={c.code} stage={avatarStage} resting={resting} px={79} />
          </div>
        </div>

        {/* Nama, julukan, hashtag */}
        <div className="mt-1.5 flex flex-col items-center text-center">
          <div className="flex flex-wrap items-baseline justify-center gap-x-1.5">
            <h2 className="text-[22px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink">{c.nama}</h2>
            <span className="text-[11.5px] font-semibold" style={{ color: deep }}>
              · {c.julukan}
            </span>
          </div>
          <p className="mt-0.5 text-[9.5px] text-ink/65">{c.hashtag.join("  ·  ")}</p>
        </div>

        {/* Pita 4 Sumbu Tipe Psikologis */}
        <div className="mt-1.5 grid grid-cols-4 gap-1.5">
          {legend.map((axis, i) => {
            const h = letters[i] as keyof typeof axis.huruf;
            return (
              <div
                key={axis.sumbu}
                className="flex flex-col items-center rounded-[11px] border border-white/90 bg-white/78 px-1 py-[3.5px] text-center"
              >
                <span className="text-[9.5px] font-bold leading-tight text-ink">
                  <span style={{ color: deep }}>{h}</span> · {axis.huruf[h]}
                </span>
                <span className="text-[7.8px] leading-tight text-ink/58">{axis.sumbu}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Bento Diagram Radar Heksagonal + 6 Skor Kompetensi Literatur */}
      <div className="relative rounded-[18px] border border-white/90 bg-white/82 px-2.5 py-2">
        <div className="mb-1 flex items-center justify-between">
          <p className="text-[8.8px] font-bold uppercase tracking-[0.1em] text-ink/75">
            {isEn ? "Peer Support Competencies" : "Diagram Kompetensi Pendamping"}
          </p>
          <span
            className="rounded-full px-2 py-[1.5px] text-[8.5px] font-bold text-ink"
            style={{ backgroundColor: pillTint }}
          >
            {isEn ? `Empathy Resilience ${resilience}%` : `Resiliensi Empati ${resilience}%`}
          </span>
        </div>

        <div className="grid grid-cols-[122px_1fr] items-center gap-2">
          <RadarHexagon radar={result.radar} dims={dims} accent={a} deep={deep} />

          <div className="flex flex-col gap-[4px]">
            {dims.map((d) => {
              const val = result.radar[d.key];
              const isTop = d.key === topDim.key;
              return (
                <div key={d.key}>
                  <div className="flex items-baseline justify-between text-[8.8px] leading-none">
                    <span className={isTop ? "font-bold text-ink" : "font-medium text-ink/80"}>
                      {d.label}
                    </span>
                    <span className="tabular-nums font-bold text-ink">{val}</span>
                  </div>
                  <div className="mt-[2px] h-[4.5px] overflow-hidden rounded-full bg-ink/10">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${val}%`, backgroundColor: isTop ? deep : bar }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Bento Catatan Gaya, Titik Rawan & Rawat Diri */}
      <div className="relative flex flex-col gap-1.5">
        <div className="rounded-[14px] border border-white/88 bg-white/76 px-2.5 py-1.5">
          <p className="text-[8.3px] font-bold uppercase tracking-[0.09em]" style={{ color: deep }}>
            {isEn ? "Helping Style" : "Gaya Pendampingan"}
          </p>
          <p className="mt-0.5 text-[9.8px] leading-[1.3] text-ink">{c.gaya}</p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div className="rounded-[14px] border border-white/88 bg-white/72 px-2.5 py-1.5">
            <p className="text-[8.2px] font-bold uppercase tracking-[0.09em] text-ink/65">
              {isEn ? "Blind Spot" : "Titik Rawan"}
            </p>
            <p className="mt-0.5 text-[9.3px] leading-[1.28] text-ink">{c.blindSpot}</p>
          </div>
          <div className="rounded-[14px] border border-white/88 bg-white/72 px-2.5 py-1.5">
            <p className="text-[8.2px] font-bold uppercase tracking-[0.09em] text-ink/65">
              {isEn ? "Self-Care Tip" : "Resep Rawat Diri"}
            </p>
            <p className="mt-0.5 text-[9.3px] leading-[1.28] text-ink">{c.caraMerawat}</p>
          </div>
        </div>
      </div>

      {/* 5. Ekosistem Kebun + Footer Literatur Psikologi */}
      <div className="relative flex flex-col gap-1">
        <div className="rounded-[15px] border border-white/88 bg-white/70 px-2.5 py-1.5">
          <div className="mb-0.5 flex items-baseline justify-between">
            <p className="text-[8.3px] font-bold uppercase tracking-[0.1em] text-ink/72">
              {isEn ? "Best Garden Matches" : "Cocok Berteman Dengan"}
            </p>
            <span className="text-[7.8px] text-ink/55">{isEn ? "In Sync & Balanced" : "Seirama & Melengkapi"}</span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {neighbors.map(({ k, rel }) => (
              <div key={k} className="flex flex-col items-center text-center">
                <PlantAvatar code={k} px={27} />
                <span className="w-full truncate text-[8.8px] font-semibold leading-tight text-ink">
                  {localizePlant(plantMap[k], lang).nama}
                </span>
                <span className="text-[7.5px] leading-tight text-ink/60">{rel}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="pb-0.5 text-center text-[7.8px] leading-tight text-ink/60">
          {isEn
            ? "SJT mapping grounded in WHO PFA, Davis IRI & Social Support · Non-clinical"
            : "Pemetaan SJT berbasis PFA (WHO), IRI (Davis) & Dukungan Sosial · Bukan diagnosis klinis"}
        </p>
      </div>
    </article>
  );
}

/** Diagram Radar Heksagonal 6 Kompetensi (SVG murni, tajam saat diekspor ke PNG 1080×1920). */
function RadarHexagon({
  radar,
  dims,
  accent,
  deep,
}: {
  radar: RadarScores;
  dims: ReturnType<typeof localizeDimensions>;
  accent: string;
  deep: string;
}) {
  const cx = 82;
  const cy = 66;
  const R = 38;
  const angles = [-90, -30, 30, 90, 150, 210].map((d) => (d * Math.PI) / 180);

  const pt = (i: number, ratio: number) => [
    +(cx + Math.cos(angles[i]) * R * ratio).toFixed(1),
    +(cy + Math.sin(angles[i]) * R * ratio).toFixed(1),
  ];

  const ringPoints = (ratio: number) =>
    angles
      .map((_, i) => pt(i, ratio).join(","))
      .join(" ");

  const dataCoords = dims.map((d, i) => pt(i, Math.max(0.16, radar[d.key] / 100)));
  const dataPoly = dataCoords.map((p) => p.join(",")).join(" ");

  const labelPos: { x: number; y: number; anchor: "middle" | "start" | "end" }[] = [
    { x: cx, y: cy - R - 7, anchor: "middle" }, // Dengar (atas)
    { x: cx + R * 0.87 + 5, y: cy - R * 0.5 + 2, anchor: "start" }, // Validasi (kanan atas)
    { x: cx + R * 0.87 + 5, y: cy + R * 0.5 + 3, anchor: "start" }, // Solusi (kanan bawah)
    { x: cx, y: cy + R + 11, anchor: "middle" }, // Tenang (bawah)
    { x: cx - R * 0.87 - 5, y: cy + R * 0.5 + 3, anchor: "end" }, // Batas (kiri bawah)
    { x: cx - R * 0.87 - 5, y: cy - R * 0.5 + 2, anchor: "end" }, // Rujuk (kiri atas)
  ];

  return (
    <svg viewBox="0 0 164 132" className="h-[104px] w-[122px] shrink-0 overflow-visible" aria-hidden>
      {/* 3 cincin jaring heksagonal */}
      {[0.34, 0.67, 1].map((r, idx) => (
        <polygon
          key={r}
          points={ringPoints(r)}
          fill={idx === 2 ? "rgba(255,255,255,0.45)" : "none"}
          stroke="#283618"
          strokeOpacity={idx === 2 ? 0.18 : 0.11}
          strokeWidth={0.9}
          strokeDasharray={idx === 1 ? "2 2" : undefined}
        />
      ))}

      {/* 6 garis sumbu */}
      {angles.map((_, i) => {
        const [x, y] = pt(i, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            stroke="#283618"
            strokeOpacity={0.13}
            strokeWidth={0.8}
          />
        );
      })}

      {/* Poligon profil pengguna */}
      <polygon
        points={dataPoly}
        fill={accent}
        fillOpacity={0.55}
        stroke={deep}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />

      {/* Titik simpul tiap dimensi */}
      {dataCoords.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.4} fill={deep} stroke="#FFFFFF" strokeWidth={0.9} />
      ))}

      {/* Label ringkas 6 sudut */}
      {dims.map((d, i) => (
        <text
          key={d.key}
          x={labelPos[i].x}
          y={labelPos[i].y}
          textAnchor={labelPos[i].anchor}
          fontSize="7.8"
          fontWeight="600"
          fill="#283618"
          opacity={0.82}
        >
          {d.short}
        </text>
      ))}
    </svg>
  );
}

/** Latar diorama habitat yang menyesuaikan karakter tiap tanaman. */
function HabitatBackdrop({
  gradId,
  biome,
  accent,
  deep,
  resting,
}: {
  gradId: string;
  biome: Biome;
  accent: string;
  deep: string;
  resting?: boolean;
}) {
  const skyTop = resting
    ? "#D7E1E4"
    : biome === "moon"
      ? mix(accent, "#E5E2EE", 0.62)
      : biome === "dune"
        ? mix(accent, "#F5EBD6", 0.72)
        : biome === "forest"
          ? mix(accent, "#DFEAE2", 0.68)
          : mix(accent, "#F7EFD8", 0.72);

  const skyMid = resting ? "#EBF0EF" : tint(accent, 0.76);
  const backHill = resting ? "#BAC7B0" : mix(accent, "#B8C99D", 0.56);
  const frontHill = resting ? "#A9B89D" : mix(accent, "#9BB17E", 0.62);
  const duneBack = mix(accent, "#DFCFAF", 0.58);
  const duneFront = mix(accent, "#C7B894", 0.52);

  return (
    <svg
      aria-hidden
      viewBox="0 0 360 140"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="72%" stopColor={skyMid} />
          <stop offset="100%" stopColor="#F9F6F2" />
        </linearGradient>
      </defs>

      <rect width="360" height="140" fill={`url(#${gradId})`} />

      {/* Halo cahaya lembut di belakang karakter */}
      <circle cx="180" cy="72" r="48" fill="#FFFFFF" opacity="0.45" />
      <circle cx="180" cy="72" r="32" fill="#FFFDF7" opacity="0.5" />

      {/* Elemen langit sesuai bioma (ditempatkan di area langit terbuka antara karakter & lencana sudut) */}
      {biome === "moon" && (
        <g>
          {/* Rasi bintang & kunang-kunang malam teduh */}
          <circle cx="92" cy="42" r="2.2" fill="#F3DFA6" opacity="0.85" />
          <circle cx="264" cy="40" r="2.4" fill="#F3DFA6" opacity="0.85" />
          <circle cx="264" cy="40" r="7" fill="#F3DFA6" opacity="0.2" />
          <MiniStar x={114} y={28} r={3.2} fill="#E7D39A" />
          <MiniStar x={242} y={30} r={3.4} fill="#E7D39A" />
          <MiniStar x={282} y={56} r={2.6} fill="#FFFFFF" />
          <MiniStar x={68} y={56} r={2.5} fill="#FFFFFF" />
        </g>
      )}

      {biome === "meadow" && (
        <g>
          {/* Matahari pagi & awan lembut */}
          <circle cx="248" cy="40" r="12.5" fill="#F5D98B" opacity="0.8" />
          <circle cx="248" cy="40" r="19" fill="#F5D98B" opacity="0.22" />
          <g fill="#FFFFFF" opacity="0.74">
            <circle cx="88" cy="46" r="7.5" />
            <circle cx="98" cy="42" r="9.5" />
            <circle cx="109" cy="45" r="7.5" />
            <rect x="86" y="45" width="25" height="6.5" rx="3.2" />
          </g>
          <MiniStar x={130} y={30} r={2.8} fill={deep} opacity={0.34} />
          <MiniStar x={282} y={56} r={2.6} fill={deep} opacity={0.3} />
        </g>
      )}

      {biome === "forest" && (
        <g>
          {/* Berkas cahaya pagi menembus teduh hutan + spora embun */}
          <polygon points="84,0 120,0 156,120 116,120" fill="#FFFFFF" opacity="0.22" />
          <polygon points="208,0 238,0 268,120 234,120" fill="#FFFFFF" opacity="0.18" />
          <circle cx="96" cy="52" r="2.2" fill="#E6CF8E" opacity="0.78" />
          <circle cx="122" cy="36" r="1.8" fill="#FFFFFF" opacity="0.82" />
          <circle cx="244" cy="40" r="2.3" fill="#E6CF8E" opacity="0.78" />
          <circle cx="276" cy="56" r="1.9" fill="#FFFFFF" opacity="0.78" />
          <MiniStar x={72} y={54} r={2.8} fill={deep} opacity={0.32} />
          <MiniStar x={262} y={50} r={2.8} fill={deep} opacity={0.32} />
        </g>
      )}

      {biome === "dune" && (
        <g>
          {/* Matahari hangat gurun botani */}
          <circle cx="248" cy="42" r="14" fill="#F2CF88" opacity="0.76" />
          <circle cx="248" cy="42" r="22" fill="#F2CF88" opacity="0.2" />
          <MiniStar x={96} y={40} r={3} fill={deep} opacity={0.32} />
          <MiniStar x={282} y={56} r={2.5} fill={deep} opacity={0.28} />
        </g>
      )}

      {/* Bukit berlapis di dasar pijakan */}
      <path
        d="M0 104 Q92 80 192 98 T360 92 L360 140 L0 140 Z"
        fill={biome === "dune" ? duneBack : backHill}
        opacity="0.78"
      />
      <path
        d="M0 114 Q180 88 360 114 L360 140 L0 140 Z"
        fill={biome === "dune" ? duneFront : frontHill}
      />

      {/* Detail flora mungil di bukit depan */}
      {biome === "dune" ? (
        <g opacity="0.7">
          <ellipse cx="64" cy="118" rx="5" ry="2.2" fill={deep} opacity="0.35" />
          <ellipse cx="73" cy="120" rx="3" ry="1.5" fill={deep} opacity="0.3" />
          <ellipse cx="292" cy="117" rx="5.5" ry="2.3" fill={deep} opacity="0.35" />
          <path d="M96 114 Q94 107 91 105 M96 114 Q97 106 98 103 M96 114 Q100 108 103 106" stroke={deep} strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
          <path d="M266 113 Q264 107 261 105 M266 113 Q267 106 268 104" stroke={deep} strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
        </g>
      ) : (
        <g>
          {/* Rumpun rumput & bunga padang mungil */}
          <path d="M54 116 Q51 109 48 107 M54 116 Q55 108 56 105 M55 116 Q59 110 62 108" stroke={deep} strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
          <path d="M304 116 Q301 109 298 107 M304 116 Q305 108 306 105 M305 116 Q309 110 312 108" stroke={deep} strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
          <circle cx="82" cy="110" r="2.6" fill="#FFFDF7" opacity="0.92" />
          <circle cx="82" cy="110" r="1.1" fill="#E8C25B" />
          <circle cx="278" cy="109" r="2.6" fill="#FFFDF7" opacity="0.92" />
          <circle cx="278" cy="109" r="1.1" fill="#E8C25B" />
        </g>
      )}
    </svg>
  );
}

function MiniStar({ x, y, r, fill, opacity = 0.85 }: { x: number; y: number; r: number; fill: string; opacity?: number }) {
  const c = +(r * 0.28).toFixed(2);
  return (
    <path
      d={`M${x} ${y - r} Q${x + c} ${y - c} ${x + r} ${y} Q${x + c} ${y + c} ${x} ${y + r} Q${x - c} ${y + c} ${x - r} ${y} Q${x - c} ${y - c} ${x} ${y - r}Z`}
      fill={fill}
      opacity={opacity}
    />
  );
}
