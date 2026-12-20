"use client";
import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Stage } from "@/lib/growth";

export type GrowthStep = Exclude<Stage, 0>;

const SKY_BG: Record<GrowthStep, string> = {
  // 1: secercah langit pagi di atas lapisan tanah
  1: "linear-gradient(180deg, #F3EDE0 0%, #EFE6D4 16%, #8C7055 24%, #6D533C 100%)",
  // 2: langit fajar lembut bertemu potongan tanah
  2: "linear-gradient(180deg, #E2ECE6 0%, #F5F1E6 56%, #8E7257 68%, #81664C 100%)",
  // 3: langit pagi lapang di atas padang rumput muda
  3: "linear-gradient(180deg, #DFEAE4 0%, #F4F2E8 62%, #BCCC9F 94%, #9E8468 100%)",
  // 4: langit pagi-siang cerah di bukit kebun luas
  4: "linear-gradient(180deg, #D3E4E2 0%, #EAF0EB 44%, #F8F4E9 74%, #C1D0A5 100%)",
  // 5: langit golden-hour hangat & berkilau di puncak taman
  5: "linear-gradient(180deg, #EFE0BD 0%, #F8F0DC 46%, #EBF0E1 78%, #C4D2A4 100%)",
};

const RESTING_SKY: Record<GrowthStep, string> = {
  1: "linear-gradient(180deg, #DCE4E6 0%, #E1E6E5 16%, #7F6752 24%, #634C38 100%)",
  2: "linear-gradient(180deg, #D2DFE3 0%, #E6ECEC 56%, #826A54 68%, #68513D 100%)",
  3: "linear-gradient(180deg, #CFDDE1 0%, #E5ECEC 62%, #A9B89A 100%)",
  4: "linear-gradient(180deg, #C7D7DC 0%, #E0E8EA 48%, #ECEFED 76%, #B4C2A6 100%)",
  5: "linear-gradient(180deg, #CEDBE0 0%, #E3E9EA 48%, #E7ECEA 78%, #B2C0A4 100%)",
};

/** Awan lembut flat-botani. */
function Cloud({ x, y, s = 1, fill = "#FFFDF8", opacity = 0.8 }: { x: number; y: number; s?: number; fill?: string; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} opacity={opacity}>
      <circle cx={-16} cy={4} r={10} />
      <circle cx={-3} cy={-2} r={13} />
      <circle cx={12} cy={1} r={11} />
      <circle cx={23} cy={6} r={8} />
      <rect x={-18} y={4} width={42} height={10} rx={5} />
    </g>
  );
}

/** Rumpun helai rumput mungil. */
function GrassTuft({ x, y, s = 1, fill = "#86A06A" }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <path d="M0 0 Q-3 -7 -7 -10 Q-2 -5 -1 0Z" />
      <path d="M0 0 Q0 -9 1 -13 Q3 -6 2 0Z" />
      <path d="M1 0 Q5 -6 8 -9 Q4 -4 3 0Z" />
    </g>
  );
}

/** Bunga padang liar mungil 5 kelopak. */
function WildFlower({ x, y, s = 1, petal = "#FFFDF7", core = "#EAC45C", stem = "#74905A" }: { x: number; y: number; s?: number; petal?: string; core?: string; stem?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 Q-1 -6 0 -11" stroke={stem} strokeWidth={1.3} fill="none" strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx={0} cy={-2.5} rx={1.6} ry={2.4} fill={petal} transform={`translate(0 -11.5) rotate(${r})`} />
      ))}
      <circle cx={0} cy={-11.5} r={1.45} fill={core} />
    </g>
  );
}

/** Bintang kilau 4-ujung lembut. */
function Star({ x, y, r = 3.5, fill = "#E6C97E", opacity = 0.8 }: { x: number; y: number; r?: number; fill?: string; opacity?: number }) {
  const c = r * 0.28;
  return (
    <path
      d={`M${x} ${y - r} Q${x + c} ${y - c} ${x + r} ${y} Q${x + c} ${y + c} ${x} ${y + r} Q${x - c} ${y + c} ${x - r} ${y} Q${x - c} ${y - c} ${x} ${y - r}Z`}
      fill={fill}
      opacity={opacity}
    />
  );
}

/**
 * Ilustrasi latar 5 tahap pertumbuhan (viewBox 440×240, garis pijakan kaki di y = 212).
 * Kamera naik secara bertahap: bawah tanah → menembus tanah → padang rumput → bukit kebun → puncak golden-hour.
 */
export function StageBackdrop({ stage, resting }: { stage: GrowthStep; resting?: boolean }) {
  return (
    <svg
      viewBox="0 0 440 240"
      preserveAspectRatio="xMidYMax slice"
      className="h-full w-full"
      aria-hidden
    >
      {stage === 1 && <UndergroundScene resting={resting} />}
      {stage === 2 && <EmergingScene resting={resting} />}
      {stage === 3 && <MeadowScene resting={resting} />}
      {stage === 4 && <GardenHillScene resting={resting} />}
      {stage === 5 && <GoldenBloomScene resting={resting} />}
      {resting && <RestingOverlay underground={stage === 1} />}
    </svg>
  );
}

/** Tahap 1 — Biji: hangat di dalam rongga tanah, di bawah hamparan rumput & secercah langit. */
function UndergroundScene({ resting }: { resting?: boolean }) {
  return (
    <g>
      {/* sinar lembut tipis di celah langit atas */}
      {!resting && <ellipse cx={220} cy={14} rx={78} ry={22} fill="#FFF9E6" opacity={0.65} />}
      {/* hamparan rumput tipis di permukaan atas */}
      <path d="M-10 34 Q110 26 220 32 Q330 38 450 30 L450 52 L-10 52Z" fill="#9BB37E" />
      <path d="M-10 42 Q120 36 220 41 Q325 46 450 39 L450 56 L-10 56Z" fill="#829B65" />
      <GrassTuft x={86} y={34} s={1.05} fill="#8AA46C" />
      <GrassTuft x={142} y={31} s={0.9} fill="#9FB782" />
      <GrassTuft x={220} y={33} s={0.95} fill="#86A06A" />
      <GrassTuft x={302} y={36} s={1} fill="#98B07B" />
      <GrassTuft x={356} y={33} s={0.9} fill="#839D66" />
      <WildFlower x={118} y={33} s={0.78} petal="#FFFDF8" core="#ECC85C" />
      <WildFlower x={328} y={35} s={0.72} petal="#F7EAC5" core="#E2B242" />

      {/* lapisan tanah hangat bertingkat */}
      <path d="M-10 50 Q80 44 170 51 Q260 56 350 49 Q400 46 450 51 L450 246 L-10 246Z" fill="#8F7358" />
      <path d="M-10 102 Q105 94 220 101 Q335 108 450 98 L450 246 L-10 246Z" fill="#7D6248" />
      <path d="M-10 172 Q120 164 220 171 Q330 178 450 168 L450 246 L-10 246Z" fill="#6D533C" />

      {/* akar-akar halus menjalar turun dari permukaan rumput */}
      <g stroke="#C6B299" strokeWidth={1.35} fill="none" strokeLinecap="round" opacity={0.38}>
        <path d="M98 49 Q94 68 84 82 M94 64 Q103 74 107 84" />
        <path d="M158 50 Q162 66 155 79 M160 60 Q170 67 174 75" />
        <path d="M220 52 Q216 68 220 82 M218 64 Q227 72 230 79" />
        <path d="M294 52 Q290 69 298 83 M292 65 Q282 73 278 80" />
        <path d="M348 49 Q354 66 346 80" />
      </g>

      {/* kerikil & bintik tekstur tanah (di luar rongga tengah) */}
      <g opacity={0.45}>
        <ellipse cx={82} cy={126} rx={9} ry={5.5} fill="#A79077" transform="rotate(-12 82 126)" />
        <ellipse cx={112} cy={188} rx={7} ry={4.5} fill="#9C846B" transform="rotate(14 112 188)" />
        <ellipse cx={74} cy={204} rx={10} ry={5.5} fill="#5F4733" transform="rotate(-6 74 204)" />
        <ellipse cx={128} cy={82} rx={5.5} ry={3.5} fill="#AE987F" />
        <ellipse cx={356} cy={120} rx={8.5} ry={5} fill="#A68F76" transform="rotate(10 356 120)" />
        <ellipse cx={332} cy={192} rx={6.5} ry={4.2} fill="#9C846B" transform="rotate(-14 332 192)" />
        <ellipse cx={368} cy={208} rx={9.5} ry={5.2} fill="#5E4632" transform="rotate(8 368 208)" />
        <ellipse cx={312} cy={86} rx={5} ry={3.2} fill="#B09A82" />
        <circle cx={102} cy={154} r={2} fill="#C4B098" />
        <circle cx={340} cy={156} r={2.2} fill="#C4B098" />
        <circle cx={146} cy={218} r={2.4} fill="#8D735A" />
        <circle cx={298} cy={220} r={2} fill="#8D735A" />
        <circle cx={188} cy={78} r={2} fill="#B9A48B" />
        <circle cx={256} cy={80} r={1.8} fill="#B9A48B" />
      </g>

      {/* rongga sarang tanah hangat & terang agar biji cokelat tampak kontras dan nyaman */}
      <path
        d="M220 96 C276 96 312 126 312 168 C312 204 282 224 220 224 C158 224 128 204 128 168 C128 126 164 96 220 96Z"
        fill="#BFA88E"
        opacity={0.42}
      />
      <path
        d="M220 103 C271 103 305 130 305 168 C305 201 278 219 220 219 C162 219 135 201 135 168 C135 130 169 103 220 103Z"
        fill="#EFE6D8"
      />
      {/* bayangan lengkung atas dalam sarang */}
      <path
        d="M140 156 C144 124 176 104 220 104 C264 104 296 124 300 156 C290 132 258 117 220 117 C182 117 150 132 140 156Z"
        fill="#DFCEB7"
        opacity={0.65}
      />
      {/* berkas hangat lembut dari celah atas menuju biji */}
      {!resting && (
        <path d="M210 104 L230 104 L250 186 L190 186Z" fill="#FFFBF0" opacity={0.42} />
      )}
      {/* lantai tanah lunak tempat kaki biji menapak (y = 212) */}
      <ellipse cx={220} cy={214} rx={78} ry={11} fill="#D9C6AE" />
      <ellipse cx={220} cy={218} rx={68} ry={7} fill="#C6AE92" opacity={0.65} />
      <ellipse cx={162} cy={212} rx={5.2} ry={2.4} fill="#B89F82" />
      <ellipse cx={171} cy={215} rx={3.2} ry={1.6} fill="#A78D70" />
      <ellipse cx={277} cy={213} rx={4.8} ry={2.2} fill="#B89F82" />
    </g>
  );
}

/** Tahap 2 — Kecambah: baru menyembul menembus permukaan tanah ke udara pagi. */
function EmergingScene({ resting }: { resting?: boolean }) {
  return (
    <g>
      {!resting && (
        <g>
          <circle cx={332} cy={48} r={24} fill="#FBF0CB" opacity={0.55} />
          <circle cx={332} cy={48} r={14} fill="#F5DF9A" opacity={0.85} />
        </g>
      )}
      <Cloud x={112} y={54} s={0.85} opacity={0.78} />
      <Cloud x={302} y={84} s={0.62} opacity={0.65} />

      {/* bukit tipis di kejauhan */}
      <path d="M-10 144 Q110 120 230 140 Q340 154 450 132 L450 170 L-10 170Z" fill="#CFDDC0" opacity={0.7} />

      {/* permukaan rumput yang baru ditembus */}
      <path d="M-10 148 Q115 138 220 146 Q330 154 450 144 L450 174 L-10 174Z" fill="#A6BC8C" />
      <path d="M-10 158 Q120 150 220 157 Q325 164 450 154 L450 180 L-10 180Z" fill="#8BA470" />
      <GrassTuft x={92} y={149} s={1.1} fill="#88A26B" />
      <GrassTuft x={136} y={146} s={0.92} fill="#9DB480" />
      <GrassTuft x={306} y={149} s={1} fill="#88A26B" />
      <GrassTuft x={352} y={147} s={1.05} fill="#97AE7B" />
      <WildFlower x={114} y={148} s={0.85} petal="#FFFDF8" core="#EAC45C" />
      <WildFlower x={332} y={150} s={0.76} petal="#F9EED1" core="#E4B84A" />

      {/* lapisan potongan tanah di paruh bawah */}
      <path d="M-10 168 Q105 160 220 168 Q335 174 450 164 L450 246 L-10 246Z" fill="#9A7E62" />
      <path d="M-10 206 Q120 198 220 205 Q330 212 450 202 L450 246 L-10 246Z" fill="#81664C" />

      {/* akar & kerikil kecil */}
      <g stroke="#CBB79F" strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.35}>
        <path d="M104 168 Q100 184 92 196" />
        <path d="M342 170 Q346 184 338 196" />
      </g>
      <g opacity={0.45}>
        <ellipse cx={86} cy={196} rx={7.5} ry={4.2} fill="#B39C82" transform="rotate(-10 86 196)" />
        <ellipse cx={124} cy={222} rx={6} ry={3.6} fill="#6F563F" transform="rotate(12 124 222)" />
        <ellipse cx={354} cy={198} rx={7} ry={4} fill="#B0997F" transform="rotate(8 354 198)" />
        <ellipse cx={318} cy={222} rx={6} ry={3.5} fill="#6F563F" transform="rotate(-8 318 222)" />
      </g>

      {/* cekungan tanah gembur terbuka di tengah tempat kecambah baru menyembul */}
      <path d="M138 156 Q160 162 178 162 L262 162 Q280 162 302 156 C312 186 300 218 220 223 C140 218 128 186 138 156Z" fill="#DFCBB1" />
      <path d="M148 160 L292 160 C298 184 288 214 220 219 C152 214 142 184 148 160Z" fill="#EAE0CE" opacity={0.85} />
      {/* gumpalan tanah gembur mungil di pinggir kiri-kanan celah */}
      <circle cx={142} cy={156} r={7.5} fill="#A88B6E" />
      <circle cx={152} cy={159} r={5.5} fill="#B89D80" />
      <circle cx={134} cy={160} r={4.5} fill="#8F7358" />
      <circle cx={298} cy={156} r={7.5} fill="#A88B6E" />
      <circle cx={288} cy={159} r={5.5} fill="#B89D80" />
      <circle cx={306} cy={160} r={4.5} fill="#8F7358" />
      <ellipse cx={220} cy={214} rx={76} ry={10.5} fill="#D4BFA4" />
      <ellipse cx={164} cy={212} rx={8} ry={3.5} fill="#BFA68A" />
      <ellipse cx={276} cy={212} rx={8} ry={3.5} fill="#BFA68A" />
    </g>
  );
}

/** Tahap 3 — Tunas: berdiri sepenuhnya di atas padang rumput muda dengan lapisan tanah tipis di bawah. */
function MeadowScene({ resting }: { resting?: boolean }) {
  return (
    <g>
      {!resting && (
        <g>
          <circle cx={336} cy={48} r={28} fill="#FCF2CE" opacity={0.6} />
          <circle cx={336} cy={48} r={16} fill="#F5DE94" opacity={0.9} />
        </g>
      )}
      <Cloud x={108} y={50} s={0.95} opacity={0.82} />
      <Cloud x={262} y={38} s={0.58} opacity={0.65} />

      {/* perbukitan lembut di belakang */}
      <path d="M-10 156 Q105 124 220 148 Q335 168 450 134 L450 200 L-10 200Z" fill="#D4E1C6" />
      <path d="M-10 174 Q125 148 245 168 Q350 182 450 158 L450 210 L-10 210Z" fill="#C1D1AC" />

      {/* padang rumput depan cerah */}
      <path d="M-10 186 Q115 174 220 180 Q325 186 450 176 L450 246 L-10 246Z" fill="#CFDDBB" />
      <path d="M-10 204 Q120 196 220 200 Q320 204 450 198 L450 246 L-10 246Z" fill="#BCCC9F" />

      {/* jalur tanah tipis di pinggir paling bawah */}
      <path d="M-10 230 Q110 225 220 229 Q330 233 450 227 L450 246 L-10 246Z" fill="#9E8468" opacity={0.85} />

      {/* bantalan rumput-pasir hangat terang di bawah kaki & daun latihan */}
      <ellipse cx={220} cy={214} rx={84} ry={12} fill="#ECE5D5" opacity={0.92} />

      {/* rumput & bunga liar di samping */}
      <GrassTuft x={84} y={196} s={1.2} fill="#8FA873" />
      <GrassTuft x={128} y={188} s={0.95} fill="#A0B784" />
      <GrassTuft x={312} y={190} s={1} fill="#8FA873" />
      <GrassTuft x={356} y={198} s={1.15} fill="#9DB480" />
      <WildFlower x={102} y={198} s={0.92} petal="#FFFDF8" core="#EAC45C" />
      <WildFlower x={334} y={200} s={0.85} petal="#F9ECC7" core="#E3B548" />
    </g>
  );
}

/** Tahap 4 — Tanaman Muda: di puncak bukit kebun yang lapang di bawah langit cerah. */
function GardenHillScene({ resting }: { resting?: boolean }) {
  return (
    <g>
      {!resting && (
        <g>
          <circle cx={340} cy={46} r={34} fill="#FCF3D2" opacity={0.55} />
          <circle cx={340} cy={46} r={19} fill="#F5DC8A" opacity={0.92} />
        </g>
      )}
      <Cloud x={102} y={50} s={1} opacity={0.85} />
      <Cloud x={246} y={34} s={0.62} opacity={0.7} />
      <Cloud x={356} y={96} s={0.7} opacity={0.65} />

      {/* dua burung mungil jauh di langit */}
      {!resting && (
        <g stroke="#7C9182" strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={0.55}>
          <path d="M126 78 Q131 73 136 77 Q141 73 146 78" />
          <path d="M150 68 Q154 64 158 67 Q162 64 166 68" />
        </g>
      )}

      {/* perbukitan kebun berlapis (kesan ruang luas & tinggi) */}
      <path d="M-10 168 Q95 134 210 158 Q330 182 450 142 L450 212 L-10 212Z" fill="#D8E4CE" />
      <path d="M-10 182 Q130 156 260 174 Q360 186 450 166 L450 220 L-10 220Z" fill="#C5D5B4" />

      {/* puncak bukit rumput tempat berdiri */}
      <path d="M-10 202 Q115 182 220 184 Q325 186 450 204 L450 246 L-10 246Z" fill="#D3E0C0" />
      <path d="M-10 222 Q115 208 220 210 Q325 212 450 224 L450 246 L-10 246Z" fill="#C1D0A5" />

      {/* semak bulat lembut di kejauhan kiri-kanan */}
      <g fill="#B1C498" opacity={0.85}>
        <circle cx={78} cy={190} r={14} />
        <circle cx={96} cy={194} r={11} />
        <circle cx={346} cy={195} r={11} />
        <circle cx={364} cy={191} r={15} />
      </g>

      {/* alas jalan setapak krem lembut di bawah kaki */}
      <ellipse cx={220} cy={214} rx={86} ry={12} fill="#F1EBDC" opacity={0.95} />

      {/* rumput & bunga kebun di tepi kiri-kanan */}
      <GrassTuft x={86} y={208} s={1.1} fill="#8EA772" />
      <GrassTuft x={126} y={202} s={0.9} fill="#9DB480" />
      <GrassTuft x={314} y={203} s={0.92} fill="#8EA772" />
      <GrassTuft x={356} y={210} s={1.1} fill="#9DB480" />
      <WildFlower x={106} y={210} s={0.95} petal="#FFFDF8" core="#EAC45C" />
      <WildFlower x={122} y={216} s={0.75} petal="#E6DCF0" core="#E6C25A" />
      <WildFlower x={324} y={214} s={0.8} petal="#F9ECC7" core="#E3B548" />
      <WildFlower x={342} y={209} s={0.95} petal="#FFFDF8" core="#EAC45C" />
    </g>
  );
}

/** Tahap 5 — Mekar: puncak taman bermandikan cahaya keemasan, kelopak melayang & bunga mekar. */
function GoldenBloomScene({ resting }: { resting?: boolean }) {
  return (
    <g>
      {/* berkas cahaya keemasan halus & halo hangat */}
      {!resting && (
        <g>
          <circle cx={220} cy={126} r={104} fill="#FFF8E2" opacity={0.48} />
          <circle cx={220} cy={126} r={68} fill="#FFFDF4" opacity={0.45} />
          {[-42, -21, 0, 21, 42].map((deg) => (
            <path
              key={deg}
              d="M206 -12 L234 -12 L226 150 L214 150Z"
              fill="#FFFDF2"
              opacity={0.2}
              transform={`rotate(${deg} 220 126)`}
            />
          ))}
          <circle cx={336} cy={46} r={34} fill="#FBEBC0" opacity={0.7} />
          <circle cx={336} cy={46} r={19} fill="#F4D57A" opacity={0.95} />
        </g>
      )}
      <Cloud x={102} y={50} s={0.96} fill="#FFFDF6" opacity={0.82} />
      <Cloud x={348} y={96} s={0.68} fill="#FFFBF0" opacity={0.72} />

      {/* perbukitan jauh bersemu sage-emas */}
      <path d="M-10 172 Q95 140 215 162 Q335 184 450 148 L450 214 L-10 214Z" fill="#DAE1C6" />
      <path d="M-10 186 Q130 162 260 178 Q360 190 450 170 L450 222 L-10 222Z" fill="#C7D4B0" />

      {/* puncak taman keemasan */}
      <path d="M-10 204 Q115 184 220 186 Q325 188 450 206 L450 246 L-10 246Z" fill="#D7E1BF" />
      <path d="M-10 224 Q115 210 220 212 Q325 214 450 226 L450 246 L-10 246Z" fill="#C4D2A4" />

      {/* alas cerah lembut di bawah kaki */}
      <ellipse cx={220} cy={214} rx={88} ry={12.5} fill="#F5EFE0" opacity={0.96} />

      {/* taman bunga mekar penuh di sisi kiri-kanan */}
      <GrassTuft x={78} y={208} s={1.15} fill="#8FA870" />
      <GrassTuft x={128} y={204} s={0.9} fill="#9DB47E" />
      <GrassTuft x={312} y={204} s={0.92} fill="#8FA870" />
      <GrassTuft x={360} y={210} s={1.15} fill="#9DB47E" />
      <WildFlower x={92} y={214} s={0.98} petal="#FFFDF8" core="#ECC558" />
      <WildFlower x={110} y={208} s={0.9} petal="#F3C7D5" core="#ECC558" />
      <WildFlower x={124} y={218} s={0.78} petal="#F7D2A8" core="#E5A25C" />
      <WildFlower x={316} y={217} s={0.82} petal="#DDD1EC" core="#ECC558" />
      <WildFlower x={332} y={209} s={0.96} petal="#FFFDF8" core="#ECC558" />
      <WildFlower x={349} y={215} s={0.88} petal="#F3C7D5" core="#ECC558" />

      {/* kupu-kupu mungil, kelopak & kilau melayang */}
      {!resting && (
        <g>
          <g transform="translate(114 96) rotate(-14)">
            <ellipse cx={-3.4} cy={-1} rx={3.8} ry={2.8} fill="#F6DF98" transform="rotate(-24 -3.4 -1)" />
            <ellipse cx={3.4} cy={-1} rx={3.8} ry={2.8} fill="#FAEBC0" transform="rotate(24 3.4 -1)" />
            <ellipse cx={-2.4} cy={2.4} rx={2.5} ry={1.9} fill="#EFC86E" />
            <ellipse cx={2.4} cy={2.4} rx={2.5} ry={1.9} fill="#F6DF98" />
            <line x1={0} y1={-3.2} x2={0} y2={3.8} stroke="#6E5A3E" strokeWidth={0.9} strokeLinecap="round" />
          </g>
          <ellipse cx={146} cy={70} rx={2.8} ry={1.5} fill="#F3C7D5" opacity={0.8} transform="rotate(-28 146 70)" />
          <ellipse cx={292} cy={78} rx={2.6} ry={1.4} fill="#FFFDF8" opacity={0.85} transform="rotate(24 292 78)" />
          <ellipse cx={308} cy={132} rx={2.5} ry={1.4} fill="#F8E2A8" opacity={0.8} transform="rotate(-18 308 132)" />
          <ellipse cx={132} cy={138} rx={2.4} ry={1.3} fill="#FFFDF8" opacity={0.8} transform="rotate(32 132 138)" />
          <Star x={156} y={40} r={3.6} fill="#E6C263" opacity={0.85} />
          <Star x={278} y={34} r={3} fill="#E6C263" opacity={0.8} />
          <Star x={96} y={142} r={2.6} fill="#EBD085" opacity={0.78} />
          <Star x={342} y={144} r={2.8} fill="#EBD085" opacity={0.78} />
        </g>
      )}
    </g>
  );
}

/** Lapisan kabut teduh & rintik embun samar saat tanaman sedang istirahat. */
function RestingOverlay({ underground }: { underground?: boolean }) {
  return (
    <g>
      <rect x={-10} y={0} width={460} height={246} fill="#D5E2E6" opacity={underground ? 0.16 : 0.26} />
      {!underground && (
        <>
          <Cloud x={148} y={44} s={0.92} fill="#EBF1F3" opacity={0.72} />
          <Cloud x={304} y={48} s={1} fill="#E3ECEF" opacity={0.78} />
          <g stroke="#8CAAB6" strokeWidth={1.4} strokeLinecap="round" opacity={0.62}>
            <line x1={116} y1={84} x2={113} y2={93} />
            <line x1={148} y1={104} x2={145} y2={113} />
            <line x1={292} y1={86} x2={289} y2={95} />
            <line x1={326} y1={108} x2={323} y2={117} />
            <line x1={222} y1={50} x2={219} y2={58} />
          </g>
        </>
      )}
    </g>
  );
}

/**
 * Bingkai diorama pertumbuhan yang membungkus karakter tanaman.
 * Saat tahap naik, latar bergeser lembut ke atas (tanah → permukaan → rumput → bukit → cahaya emas).
 */
export function GrowthStage({
  stage,
  resting,
  size = "hero",
  className,
  children,
}: {
  stage: Stage;
  resting?: boolean;
  size?: "hero" | "compact";
  className?: string;
  children: ReactNode;
}) {
  const st = Math.max(1, stage) as GrowthStep;
  const bg = resting ? RESTING_SKY[st] : SKY_BG[st];
  const isCompact = size === "compact";

  return (
    <div
      className={cn(
        "relative flex w-full items-end justify-center overflow-hidden",
        isCompact ? "h-[176px] max-w-[260px] rounded-[20px] pb-[10px]" : "h-[240px] border-b border-ink/5 pb-[14px]",
        className
      )}
      style={{ background: bg }}
    >
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={`${st}-${resting ? "r" : "a"}`}
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0"
          style={{ background: bg }}
        >
          <StageBackdrop stage={st} resting={resting} />
        </motion.div>
      </AnimatePresence>
      <div className="relative z-10 flex items-end justify-center">{children}</div>
    </div>
  );
}
