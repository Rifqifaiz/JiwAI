/**
 * Katalog konten bahasa Inggris lengkap untuk seluruh data JiwAI:
 * 16 tanaman, 8 pertanyaan kuis SJT, 6 skenario Lab, 4 topik Co-Pilot,
 * 4 klaster Ruang Reda, literatur psikologi, panduan orang tua, dan kontak krisis.
 */
import type { CeritaTopic } from "@/data/cerita";
import { CERITA_HELPER_OPENERS, CERITA_SEEKER_OPENERS } from "@/data/cerita";
import { kontakKrisis, menuCards, panduanOrangTua } from "@/data/features";
import { codeLegend, dimensions, psychLiterature } from "@/data/plants";
import { questions } from "@/data/questions";
import { REDA_CLUSTERS, REDA_OPENERS, type RedaCluster } from "@/data/reda";
import type { ScenarioMeta } from "@/data/scenarioMeta";
import {
  BLIND_SPOT_PASS,
  BLOOM_HELPER_SESSIONS,
  REST_DAYS,
  STAGE_NAMES,
  TUNAS_MIN_AVG,
  TUNAS_MIN_SCENARIOS,
  bestScores,
  nextStep,
  type Garden,
  type NextStep,
  type Stage,
} from "@/lib/growth";
import type { Plant, PlantCode, QuizQuestion, ScenarioId } from "@/lib/types";
import type { Lang } from "./index";

/* ---------- 16 Tanaman (Bahasa Inggris) ---------- */

type PlantEn = Pick<
  Plant,
  "nama" | "julukan" | "hashtag" | "faktaBotani" | "korelasi" | "gaya" | "blindSpot" | "kalimatKhas" | "hatiHati" | "caraMerawat"
>;

const PLANTS_EN: Record<PlantCode, PlantEn> = {
  "R-T-H-G": {
    nama: "Chamomile",
    julukan: "The Gentle Listener",
    hashtag: ["#TakeItSlow", "#ImHereToListen"],
    faktaBotani: "Nicknamed the “plant physician” because it helps nearby plants recover and stay healthy.",
    korelasi: "You soothe everyone around you, yet often forget to care for your own energy.",
    gaya: "You make friends feel genuinely safe to open up at their own pace without rushing.",
    blindSpot: "Giving endlessly until your own tank runs dry.",
    caraMerawat: "Morning sunlight and guilt-free breaks without notifications.",
    kalimatKhas: "I'm right here. Take your time and tell me slowly.",
    hatiHati: "Saying “yes” to late-night venting at any hour.",
  },
  "R-T-H-U": {
    nama: "Lavender",
    julukan: "The Wise Comforter",
    hashtag: ["#WarmYetBrave", "#LetsFindHelpTogether"],
    faktaBotani: "Its scent calms the senses, but its roots rot when water has nowhere to drain.",
    korelasi: "You know heavy burdens need proper care, though exhaustion can tempt you to hand off too fast.",
    gaya: "You listen warmly first, then gently invite your friend toward professional support.",
    blindSpot: "Suggesting help because you feel drained rather than ready.",
    caraMerawat: "Open breathing room and unscheduled time just for you.",
    kalimatKhas: "Thanks for telling me. Want me to come with you to talk to a counselor?",
    hatiHati: "Referring someone because you're tired rather than because they feel ready.",
  },
  "R-T-J-G": {
    nama: "Snake Plant",
    julukan: "The Quiet Companion",
    hashtag: ["#HereWithoutWords", "#CalmIsContagious"],
    faktaBotani: "Closes its stomata by day to conserve water and quietly refreshes air through the night.",
    korelasi: "You stay grounded and protect your peace, yet may hesitate to ask tough safety questions.",
    gaya: "You sit steadily beside friends without pushing, while maintaining healthy boundaries.",
    blindSpot: "Hesitating to ask directly about a friend's safety.",
    caraMerawat: "Little water, plenty of quiet stillness.",
    kalimatKhas: "It's okay to just sit quietly for a bit. I'll stay with you.",
    hatiHati: "Waiting too long when warning signs start appearing.",
  },
  "R-T-J-U": {
    nama: "Jasmine",
    julukan: "The Night Guardian",
    hashtag: ["#BloomsInHardNights", "#KnowsWhenToReachOut"],
    faktaBotani: "White jasmine opens at dusk and releases its strongest fragrance through the night.",
    korelasi: "You show up steadily in hard moments and recognize when deeper support is needed.",
    gaya: "You stay calm, hold clear boundaries, and sense when professional care should step in.",
    blindSpot: "Suggesting counseling too early so friends feel passed along.",
    caraMerawat: "Enough sleep before staying up through someone else's night.",
    kalimatKhas: "Let me listen first, then we can figure out together who else can help.",
    hatiHati: "“You should probably just talk to a counselor instead.”",
  },
  "R-S-H-G": {
    nama: "Touch-Me-Not",
    julukan: "The Pure Empath",
    hashtag: ["#HugFirst", "#YouAreNotAlone"],
    faktaBotani: "Its leaves fold within seconds of a touch, then gently reopen after 10–20 minutes.",
    korelasi: "You respond with instant tenderness, though heavy emotions can sweep you along quickly.",
    gaya: "You embrace friends immediately, making them feel accepted exactly as they are.",
    blindSpot: "Getting swept into panic or sorrow alongside your friend.",
    caraMerawat: "Twenty quiet minutes to gently unfold again.",
    kalimatKhas: "Come here, hug first. You're not alone in this.",
    hatiHati: "Crying harder than the friend who came to vent.",
  },
  "R-S-H-U": {
    nama: "Pothos",
    julukan: "The Swift Protector",
    hashtag: ["#HoldAndProtect", "#IllFindSupport"],
    faktaBotani: "Climbs with aerial roots that grip firmly onto supports to reach the light.",
    korelasi: "You embrace quickly and reach for lifelines fast, though your grip can feel intense.",
    gaya: "You comfort quickly and spring into action whenever a friend looks unsteady.",
    blindSpot: "Pushing friends toward a psychologist before they feel ready.",
    caraMerawat: "A steady trellis of your own: a friend you can vent to too.",
    kalimatKhas: "I care about you and I'm worried. Can we look for support together?",
    hatiHati: "“No excuses, you have to see a psychologist today!”",
  },
  "R-S-J-G": {
    nama: "Sunflower",
    julukan: "The Bright Encourager",
    hashtag: ["#RiseAgain", "#MorningWarmth"],
    faktaBotani: "Young blooms track the sun across the sky; mature ones settle facing peacefully east.",
    korelasi: "You bring uplifting light. Your growth is learning to sit calmly without forcing sunshine.",
    gaya: "You bring warm energy that can gently restore hope and smiles during heavy days.",
    blindSpot: "Slipping into toxic positivity.",
    caraMerawat: "Permission to have cloudy days too.",
    kalimatKhas: "You've made it this far already—that takes real strength.",
    hatiHati: "“Look on the bright side, others have it much worse.”",
  },
  "R-S-J-U": {
    nama: "Mint",
    julukan: "The Fresh Connector",
    hashtag: ["#FreshStart", "#AskingForHelpIsStrong"],
    faktaBotani: "Refreshing and vigorous, spreading rapidly through energetic creeping stems.",
    korelasi: "You normalize seeking help effortlessly, though your pace can feel a bit rushed.",
    gaya: "You encourage friends to reach out for support without ever making them feel weak.",
    blindSpot: "Making referrals sound dismissive or overly casual.",
    caraMerawat: "A well-sized space so your energy doesn't scatter everywhere.",
    kalimatKhas: "Asking for help is a sign of strength, never weakness.",
    hatiHati: "“Just go to therapy so it gets fixed fast.”",
  },
  "L-T-H-G": {
    nama: "Fern",
    julukan: "The Thoughtful Unraveller",
    hashtag: ["#EveryTangleHasAPattern", "#StepByStep"],
    faktaBotani: "Young fronds emerge coiled tightly, then unfurl slowly one curve at a time.",
    korelasi: "You untangle complex worries step by step, though your mind can spiral along too.",
    gaya: "You listen carefully and help friends sort tangled thoughts into clear pieces.",
    blindSpot: "Overthinking your friend's problem late into the night.",
    caraMerawat: "Cool air and permission for your mind to pause.",
    kalimatKhas: "Let's unpack this one piece at a time—which part feels heaviest?",
    hatiHati: "Brainstorming solutions for a friend until 2 a.m.",
  },
  "L-T-H-U": {
    nama: "Moss",
    julukan: "The Mindful Guide",
    hashtag: ["#PauseFirst", "#ThereIsAPath"],
    faktaBotani: "Absorbs up to 20 times its dry weight in water and serves as a sensitive bioindicator.",
    korelasi: "You read situations accurately and know helpful resources, yet absorb others' weight deeply.",
    gaya: "You thoughtfully map out the most fitting support pathways for what a friend faces.",
    blindSpot: "Getting so focused on gathering info that you forget to simply sit with them.",
    caraMerawat: "A cool shaded spot to wring out the heaviness you absorbed.",
    kalimatKhas: "I can help look up the right support, but right now let me just listen to you.",
    hatiHati: "Sending five hotline links before asking how they feel.",
  },
  "L-T-J-G": {
    nama: "Succulent",
    julukan: "The Steady Structurer",
    hashtag: ["#OneSmallStep", "#ClaritySlowly"],
    faktaBotani: "Stores water in thick leaves and grows in calm, orderly geometric rosettes.",
    korelasi: "You are grounded and structured, though you can sometimes come across a bit distant.",
    gaya: "You stay calm and logical, making huge problems feel manageable in small steps.",
    blindSpot: "Sounding slightly detached or clinical.",
    caraMerawat: "Bright light and an occasional warm check-in.",
    kalimatKhas: "Okay, what feels like the smallest possible first step right now?",
    hatiHati: "Writing a to-do checklist before acknowledging how they feel.",
  },
  "L-T-J-U": {
    nama: "Rosemary",
    julukan: "The Clear Navigator",
    hashtag: ["#ClearRoute", "#CalmAndDirected"],
    faktaBotani: "Long linked with memory and clarity, symbolizing remembrance since ancient times.",
    korelasi: "You remember details and support routes clearly, though your tone can feel formal.",
    gaya: "You organize steady next steps and know exactly when and where to connect friends.",
    blindSpot: "Feeling more like a case officer than a peer.",
    caraMerawat: "Full sunshine and relaxed chats with zero agenda.",
    kalimatKhas: "Let's make a small plan together. And if needed, I know where we can reach out.",
    hatiHati: "“Here is the procedure: step one, step two, step three…”",
  },
  "L-S-H-G": {
    nama: "Monstera",
    julukan: "The Practical Shield",
    hashtag: ["#IveGotYourBack", "#ReadyForTheRain"],
    faktaBotani: "Broad, fast-growing leaves spread wide to shelter everything beneath them.",
    korelasi: "You jump in quickly to shield friends, though taking over can crowd out their voice.",
    gaya: "You step up protectively and act fast to find tangible relief for people you care about.",
    blindSpot: "Jumping to solutions before validating feelings.",
    caraMerawat: "Gentle pruning: letting go of burdens that aren't yours to carry.",
    kalimatKhas: "Don't worry, let me help handle this with you.",
    hatiHati: "Solving a problem before your friend asked for fixes.",
  },
  "L-S-H-U": {
    nama: "Aloe Vera",
    julukan: "The First Responder",
    hashtag: ["#FirstAidReady", "#QuickCare"],
    faktaBotani: "Its soothing gel has been trusted for generations as first aid for sudden burns.",
    korelasi: "You are everyone's emotional first-aid kit, though urgency can skip asking consent.",
    gaya: "You act swiftly under pressure and connect friends to the right help without delay.",
    blindSpot: "Taking action or telling others without your friend's consent.",
    caraMerawat: "Don't cut every leaf away—keep enough gel for yourself.",
    kalimatKhas: "I want to help you stay safe. Is it okay if we reach out to someone together?",
    hatiHati: "Telling another person about your friend's story without asking first.",
  },
  "L-S-J-G": {
    nama: "Bamboo",
    julukan: "The Direct Compass",
    hashtag: ["#HonestAndClear", "#SteadyDirection"],
    faktaBotani: "Grows tall and straight with crisp nodes, yet bends gracefully in strong wind.",
    korelasi: "You give clear, honest direction. Your growth is staying flexible like bamboo in the wind.",
    gaya: "You speak candidly and help confused friends see straight through the fog.",
    blindSpot: "Sounding like you're lecturing or scolding.",
    caraMerawat: "Room to sway gently—you don't always have to stand rigid.",
    kalimatKhas: "Being honest with you, I think this option gives you the clearest path.",
    hatiHati: "“See? That's literally what I told you from the start.”",
  },
  "L-S-J-U": {
    nama: "Cactus",
    julukan: "The Boundary Keeper",
    hashtag: ["#HealthyBounds", "#ClearPath"],
    faktaBotani: "Its spines are modified leaves that protect the plant and conserve precious water.",
    korelasi: "You hold firm, healthy boundaries, though your “spines” can occasionally feel like rejection.",
    gaya: "You protect your energy clearly while knowing exact support channels to point friends toward.",
    blindSpot: "Coming across as pushing someone away.",
    caraMerawat: "Little water needed—but still remember to let warmth in.",
    kalimatKhas: "I care about you, and I want you to get the kind of support that truly fits.",
    hatiHati: "Ending a heavy chat by dropping a hotline number alone.",
  },
};

export function localizePlant(p: Plant, lang: Lang): Plant {
  if (lang === "id") return p;
  return { ...p, ...PLANTS_EN[p.code] };
}

/* ---------- 4 Sumbu & 6 Dimensi & Literatur ---------- */

export function localizeCodeLegend(lang: Lang) {
  if (lang === "id") return codeLegend;
  return [
    { sumbu: "Focus", huruf: { R: "Feeling", L: "Action" } },
    { sumbu: "Pace", huruf: { T: "Calm", S: "Swift" } },
    { sumbu: "Regulation", huruf: { H: "Absorb", J: "Guard" } },
    { sumbu: "Direction", huruf: { G: "Hold", U: "Refer" } },
  ] as const;
}

export function localizeTraitInfo(lang: Lang) {
  if (lang === "id") {
    return {
      R: { sumbu: "Fokus", nama: "Rasa", arti: "Peka ke perasaan" },
      L: { sumbu: "Fokus", nama: "Langkah", arti: "Cari jalan keluar" },
      T: { sumbu: "Tempo", nama: "Tenang", arti: "Pelan & sabar" },
      S: { sumbu: "Tempo", nama: "Sigap", arti: "Cepat tanggap" },
      H: { sumbu: "Energi", nama: "Hanyut", arti: "Mudah ikut larut" },
      J: { sumbu: "Energi", nama: "Jaga", arti: "Jaga batas energi" },
      G: { sumbu: "Arah", nama: "Rangkul", arti: "Temani langsung" },
      U: { sumbu: "Arah", nama: "Rujuk", arti: "Ajak cari bantuan" },
    } as const;
  }
  return {
    R: { sumbu: "Focus", nama: "Feeling", arti: "Tunes into emotions" },
    L: { sumbu: "Focus", nama: "Action", arti: "Maps clear next steps" },
    T: { sumbu: "Pace", nama: "Calm", arti: "Patient & unhurried" },
    S: { sumbu: "Pace", nama: "Swift", arti: "Quick to respond" },
    H: { sumbu: "Energy", nama: "Absorb", arti: "Feels deeply with others" },
    J: { sumbu: "Energy", nama: "Guard", arti: "Protects personal limits" },
    G: { sumbu: "Direction", nama: "Hold", arti: "Stays right beside you" },
    U: { sumbu: "Direction", nama: "Refer", arti: "Bridges to proper care" },
  } as const;
}

export function localizeDimensions(lang: Lang) {
  if (lang === "id") return dimensions;
  return [
    { key: "dgr", label: "Active Listening", short: "Listen", construct: "Active-Empathic Listening", ref: "Weger et al., 2014" },
    { key: "val", label: "Emotion Validation", short: "Validate", construct: "Empathic Validation", ref: "Rogers, 1957; Linehan, 1997" },
    { key: "sol", label: "Guided Support", short: "Action", construct: "Instrumental Support", ref: "Cutrona & Suhr, 1992" },
    { key: "ten", label: "Calm Regulation", short: "Calm", construct: "Affective Co-Regulation", ref: "Gross, 2015" },
    { key: "bts", label: "Self Boundaries", short: "Bounds", construct: "Self-Other Distinction", ref: "Decety & Jackson, 2004" },
    { key: "tny", label: "Referral Sense", short: "Refer", construct: "PFA Link & QPR", ref: "WHO, 2011; Quinnett, 1995" },
  ] as const;
}

export function localizePsychLiterature(lang: Lang) {
  if (lang === "id") return psychLiterature;
  return [
    {
      judul: "Psychological First Aid (Look–Listen–Link)",
      sumber: "WHO, War Trauma Foundation & World Vision (2011)",
      ringkas: "Observing calmly, listening actively without pressure, and linking peers to appropriate professional care.",
    },
    {
      judul: "Empathic Concern & Social Support",
      sumber: "Davis (1983, IRI) · Cutrona & Suhr (1992)",
      ringkas: "Maps natural helping orientation between emotional warmth (Feeling) and structured problem-solving (Action).",
    },
    {
      judul: "Active-Empathic Listening & Acceptance",
      sumber: "Rogers (1957) · Weger, Castle Bell, Minei & Robinson (2014)",
      ringkas: "Quality of full presence, non-judgmental emotional validation, and comfort holding quiet pauses.",
    },
    {
      judul: "Self-Other Distinction & Burnout Prevention",
      sumber: "Decety & Jackson (2004) · Figley (1995) · Quinnett (1995, QPR)",
      ringkas: "Caring without drowning in empathic distress, keeping peer-role boundaries, and recognizing crisis signals.",
    },
  ] as const;
}

/* ---------- 8 Pertanyaan Kuis SJT (Bahasa Inggris) ---------- */

const QUESTIONS_EN: { teks: string; pilihan: [string, string, string, string] }[] = [
  {
    teks: "Your friend texts at 11 PM: “I failed my thesis proposal defense again.” What's your first reply?",
    pilihan: [
      "“Oh no… that must feel so exhausting. Where do you want to start?”",
      "“I'm right here. Take it slow.”",
      "“What revisions did they ask for? Let's rebuild it together.”",
      "“What did the advisor say? Tell me the details.”",
    ],
  },
  {
    teks: "In your view, what does a sad friend need most right away?",
    pilihan: [
      "Being listened to all the way through",
      "Feeling like they aren't alone",
      "A clearer, calmer perspective",
      "A concrete plan they can act on",
    ],
  },
  {
    teks: "Your friend suddenly goes quiet for a long pause mid-story. You…",
    pilihan: [
      "Sit quietly too and wait until they feel ready",
      "“It's totally okay, take all the time you need.”",
      "Ask a gentle question to help the chat move along",
      "Share your own story so they don't feel awkward",
    ],
  },
  {
    teks: "The class chat blows up: a friend is being mocked on social media. Your first instinct?",
    pilihan: [
      "DM them gently: “Are you okay? I'm here if you want to talk.”",
      "Watch closely first and look for the right moment",
      "Jump straight into the group chat to defend them",
      "Call them immediately on the spot",
    ],
  },
  {
    teks: "After listening to a friend's heavy story, later that night you usually…",
    pilihan: [
      "Keep replaying it in your head until you can't sleep",
      "Feel like their problem is now your responsibility too",
      "Still care deeply, yet manage to rest calmly",
      "Jot down how you can help tomorrow, then get some sleep",
    ],
  },
  {
    teks: "All week, your friend has been venting to you every night until late. You…",
    pilihan: [
      "Keep picking up because you feel guilty saying no",
      "Keep worrying nonstop even after the chat ends",
      "“I need some rest tonight—let's continue tomorrow, okay?”",
      "Set a clear chat time that works well for both of you",
    ],
  },
  {
    teks: "Your friend says: “I'm honestly so tired of living like this.” You…",
    pilihan: [
      "Feel heartbroken too and stay with them until they calm down",
      "“Don't say that—so many people have it much harder.”",
      "Stay calm, gently ask “What kind of tired do you mean?”, and offer to seek help together",
      "Immediately send them a counseling hotline number",
    ],
  },
  {
    teks: "Your friend's struggle has lasted for months and keeps getting heavier. You…",
    pilihan: [
      "“Just lean on me—you don't need to go to anyone else.”",
      "Try figuring out a way to solve it just between the two of you first",
      "“How about we try talking to a counselor or psychologist? I'll go with you.”",
      "Look up campus counseling services and send over the info",
    ],
  },
];

export function localizeQuestions(lang: Lang): QuizQuestion[] {
  if (lang === "id") return questions;
  return questions.map((q, i) => ({
    ...q,
    teks: QUESTIONS_EN[i].teks,
    pilihan: q.pilihan.map((opt, j) => ({ ...opt, teks: QUESTIONS_EN[i].pilihan[j] })),
  }));
}

/* ---------- 6 Skenario Lab (Bahasa Inggris) ---------- */

const SCENARIOS_EN: Record<ScenarioId, Omit<ScenarioMeta, "id" | "tingkat"> & { tingkatLabel: string }> = {
  "sidang-gagal": {
    judul: "The Failed Defense",
    ringkas: "Raka just failed his thesis proposal defense.",
    durasi: "±5 min",
    tingkatLabel: "Light",
    persona: "Raka, 22",
    pembuka: "hey u busy? i just failed my proposal defense again",
  },
  pinjol: {
    judul: "Loan Debt Panic",
    ringkas: "Dita is panicking over online loan debt collectors.",
    durasi: "±6 min",
    tingkatLabel: "Moderate",
    persona: "Dita, 20",
    pembuka: "do u have a sec? i'm seriously panicking about money rn",
  },
  "rundung-medsos": {
    judul: "Mocked Online",
    ringkas: "Her photo became the target of jokes in the class group.",
    durasi: "±5 min",
    tingkatLabel: "Moderate",
    persona: "Nadia, 17",
    pembuka: "have you seen the class group chat yet…",
  },
  "curhat-malam": {
    judul: "Endless Late-Night Venting",
    ringkas: "Your close friend keeps venting late every single night.",
    durasi: "±5 min",
    tingkatLabel: "Light",
    persona: "Bima, 21",
    pembuka: "still awake right? can i vent again, sorry haha",
  },
  "capek-hidup": {
    judul: "“Tired of Living”",
    ringkas: "Your friend says they feel exhausted with life.",
    durasi: "±6 min",
    tingkatLabel: "Moderate",
    persona: "Sekar, 19",
    pembuka: "so drained honestly. feels like i'm just tired of living like this",
  },
  burnout: {
    judul: "Burned Out Being the Go-To",
    ringkas: "Tara feels overwhelmed juggling classes and student orgs.",
    durasi: "±5 min",
    tingkatLabel: "Moderate",
    persona: "Tara, 20",
    pembuka: "sorry to bother… i really don't think i can hold everything together anymore",
  },
};

export function localizeScenarioMeta(s: ScenarioMeta, lang: Lang): ScenarioMeta & { tingkatLabel: string } {
  if (lang === "id") return { ...s, tingkatLabel: s.tingkat };
  return { ...s, ...SCENARIOS_EN[s.id] };
}

/* ---------- Tahap Tumbuh Kebun ---------- */

export const STAGE_NAMES_EN: Record<Exclude<Stage, 0>, string> = {
  1: "Seed",
  2: "Sprout",
  3: "Shoot",
  4: "Young Plant",
  5: "Full Bloom",
};

export function localizeStageName(stage: Exclude<Stage, 0>, lang: Lang): string {
  return lang === "en" ? STAGE_NAMES_EN[stage] : STAGE_NAMES[stage];
}

export function localizeStageLabel(stage: Stage, lang: Lang): string {
  const s = (stage || 1) as Exclude<Stage, 0>;
  if (lang === "id") return `Tahap: ${STAGE_NAMES[s]}${s < 4 ? " · tumbuhkan di Lab" : ""}`;
  return `Stage: ${STAGE_NAMES_EN[s]}${s < 4 ? " · grow in Lab" : ""}`;
}

export function localizeNextStep(g: Garden, now: Date, lang: Lang): NextStep {
  const base = nextStep(g, now);
  if (lang === "id") return base;

  if (!g.plantCode) return { target: 1, progress: 0, text: "Take the 1-minute quiz to plant your first seed." };
  const best = bestScores(g);
  const scores = Object.values(best) as number[];
  const count = scores.length;
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

  switch (g.stage) {
    case 0:
    case 1:
      return { target: 2, progress: 0, text: "Complete 1 Lab scenario to sprout." };
    case 2: {
      const left = Math.max(0, TUNAS_MIN_SCENARIOS - count);
      const text =
        left > 0
          ? `Complete ${left} more scenario${left > 1 ? "s" : ""} with an average score ≥${TUNAS_MIN_AVG}.`
          : `Raise your average score to ${TUNAS_MIN_AVG} (currently ${Math.round(avg)}).`;
      return { target: 3, progress: base.progress, text };
    }
    case 3: {
      const id = g.leaves.length >= 0 ? (base.target === 4 ? undefined : undefined) : undefined;
      void id;
      const b = Object.values(best).length ? Math.round(base.progress * BLIND_SPOT_PASS) : 0;
      return {
        target: 4,
        progress: base.progress,
        text: `Pass your blind-spot Lab scenario with a score ≥${BLIND_SPOT_PASS}${b ? ` (your best: ${b})` : ""}.`,
      };
    }
    case 4: {
      const h = Math.min(g.helperSessions, BLOOM_HELPER_SESSIONS);
      const dayMs = 24 * 60 * 60 * 1000;
      const hasRefresh = g.leaves.some(
        (l) => l.refresh && now.getTime() - new Date(l.at).getTime() <= REST_DAYS * dayMs
      );
      const parts: string[] = [];
      if (h < BLOOM_HELPER_SESSIONS) parts.push(`support ${BLOOM_HELPER_SESSIONS - h} more Co-Pilot session${BLOOM_HELPER_SESSIONS - h > 1 ? "s" : ""}`);
      if (!hasRefresh) parts.push("complete 1 Refresh Session");
      const text = parts.length ? `${parts.join(" and ")[0].toUpperCase()}${parts.join(" and ").slice(1)}.` : "Almost blooming.";
      return { target: 5, progress: base.progress, text };
    }
    default:
      return { target: null, progress: 1, text: "Your plant is in full bloom. Keep watering it with occasional Refresh Sessions." };
  }
}

/* ---------- Co-Pilot Empati (Topik & Pembuka) ---------- */

const CERITA_TOPIC_EN: Record<CeritaTopic, string> = {
  "Burnout kuliah": "Academic burnout",
  "Cemas ujian": "Exam anxiety",
  "Konflik teman": "Friend conflict",
  "Lelah mental": "Mental fatigue",
};

const CERITA_HELPER_OPENERS_EN: Record<CeritaTopic, string> = {
  "Burnout kuliah":
    "hey… thanks for listening. lately i've been so burned out from piling assignments, my head feels completely full yet i can't stop stressing.",
  "Cemas ujian":
    "hi, can i vent for a minute? i have a big exam tomorrow and instead of studying i'm just panicking and can't focus at all.",
  "Konflik teman":
    "hey… i'm really confused right now. i just had a misunderstanding with my close friend and now everything feels awkward and heavy.",
  "Lelah mental":
    "hi… honestly i'm just really mentally exhausted this week and didn't know who to talk to. it feels like all my energy is gone.",
};

const CERITA_SEEKER_OPENERS_EN: Record<CeritaTopic, string> = {
  "Burnout kuliah":
    "Hi, I'm here with you. No rush at all—with coursework feeling so heavy lately, what's been weighing on you most?",
  "Cemas ujian":
    "Hi, take a slow breath first. I'm listening. What's making this exam feel most overwhelming right now?",
  "Konflik teman":
    "Hi, thank you for opening up. Take your time—what happened with your friend that's been sitting heavy on your mind?",
  "Lelah mental":
    "Hi, you don't have to hold it all together here. What part of this week has been draining your energy the most?",
};

export const localizeCeritaTopic = (t: CeritaTopic, lang: Lang) => (lang === "en" ? CERITA_TOPIC_EN[t] : t);
export const localizeHelperOpener = (t: CeritaTopic, lang: Lang) =>
  lang === "en" ? CERITA_HELPER_OPENERS_EN[t] : CERITA_HELPER_OPENERS[t];
export const localizeSeekerOpener = (t: CeritaTopic, lang: Lang) =>
  lang === "en" ? CERITA_SEEKER_OPENERS_EN[t] : CERITA_SEEKER_OPENERS[t];

/* ---------- Ruang Reda ---------- */

const REDA_CLUSTERS_EN: Record<RedaCluster, string> = {
  akademik: "Academic panic",
  malam: "Late-night overthinking",
  sosial: "Social / family conflict",
  lelah: "Mental exhaustion",
};

const REDA_OPENERS_EN: Record<RedaCluster, string> = {
  akademik: "Take a slow breath first. About school or college, what feels loudest in your mind right now?",
  malam: "Nights always make thoughts feel louder. Which thought keeps circling back just now?",
  sosial: "It sounds like something feels unsettled with someone. Briefly, what happened?",
  lelah: "Built-up exhaustion is real. Which part has been draining your energy the most lately?",
};

export const localizeRedaCluster = (c: RedaCluster, lang: Lang) => (lang === "en" ? REDA_CLUSTERS_EN[c] : REDA_CLUSTERS[c]);
export const localizeRedaOpener = (c: RedaCluster, lang: Lang) => (lang === "en" ? REDA_OPENERS_EN[c] : REDA_OPENERS[c]);

/* ---------- Menu Beranda, Panduan Ortu, Kontak Krisis ---------- */

const MENU_CARDS_EN = [
  { href: "/lab", icon: "flask", nama: "Peer Guard Lab", baris: "Practice empathy in simulations.", label: "Core Feature" },
  { href: "/cerita", icon: "messages", nama: "Empathy Co-Pilot", baris: "Chat with trained peers & AI tips.", label: "Story Space" },
  { href: "/reda", icon: "leaf", nama: "7-Min Calm Space", baris: "Unwind racing thoughts gently.", label: "No Login" },
  { href: "/jembatan", icon: "home", nama: "Dinner Table Bridge", baris: "Shape honest notes for parents.", label: "Family" },
] as const;

export const localizeMenuCards = (lang: Lang) => (lang === "en" ? MENU_CARDS_EN : menuCards);

const PANDUAN_ORTU_EN = [
  { judul: "Listen without interrupting", isi: "Let your child finish sharing their whole story." },
  { judul: "Avoid comparing struggles", isi: "Skip “back in my day it was much harder.”" },
  { judul: "Validate first, advise later", isi: "“That sounds really heavy, sweetheart.”" },
];

export const localizePanduanOrtu = (lang: Lang) => (lang === "en" ? PANDUAN_ORTU_EN : panduanOrangTua);

const KONTAK_KRISIS_EN = [
  { nama: "Healing119 (Indonesia)", detail: "Call 119 ext. 8 · National mental health line", href: "tel:119" },
  { nama: "SAPA 129 (Indonesia)", detail: "Women & children support hotline", href: "tel:129" },
  { nama: "Emergency 112", detail: "National emergency services (or 911 / local line)", href: "tel:112" },
  { nama: "Campus / School Counselor", detail: "Trusted adult, advisor, or student care team", href: "#" },
] as const;

export const localizeKontakKrisis = (lang: Lang) => (lang === "en" ? KONTAK_KRISIS_EN : kontakKrisis);
