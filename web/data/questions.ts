import type { QuizQuestion } from "@/lib/types";

/**
 * 8 pertanyaan Kartu Karakter. Teks persis dari brief.
 * Skor tiap pilihan ada di lib/quiz/score.ts (SCORE_TABLE), terikat ke urutan di sini.
 */
const q = (id: number, sumbu: QuizQuestion["sumbu"], teks: string, pilihan: string[]): QuizQuestion => ({
  id,
  sumbu,
  teks,
  pilihan: pilihan.map((t, i) => ({ id: `${id}${"abcd"[i]}`, teks: t })),
});

export const questions: QuizQuestion[] = [
  q(1, "fokus", "Temanmu chat jam 11 malam: “Aku gagal lagi di sidang proposal.” Balasan pertamamu?", [
    "“Ya ampun… pasti capek banget ya. Mau cerita dari mana?”",
    "“Aku di sini kok. Pelan-pelan aja.”",
    "“Revisinya apa aja? Yuk kita susun ulang.”",
    "“Dosennya bilang apa? Ceritain detailnya.”",
  ]),
  q(2, "fokus", "Menurutmu, teman yang lagi sedih paling butuh…", [
    "Didengar sampai selesai",
    "Merasa nggak sendirian",
    "Sudut pandang yang lebih jernih",
    "Rencana yang bisa langsung dijalankan",
  ]),
  q(3, "tempo", "Temanmu tiba-tiba diam lama di tengah cerita. Kamu…", [
    "Ikut diam, menunggu dia siap",
    "“Nggak apa-apa, ambil waktumu.”",
    "Bertanya pelan biar obrolan jalan lagi",
    "Cerita pengalamanmu biar dia nggak canggung",
  ]),
  q(4, "tempo", "Grup kelas heboh: satu temanmu dirundung di media sosial. Refleksmu?", [
    "DM dia pelan: “Kamu oke? Aku ada kalau mau ngobrol.”",
    "Pantau dulu, cari waktu yang pas",
    "Langsung membela dia di grup",
    "Langsung telepon dia saat itu juga",
  ]),
  q(5, "energi", "Setelah mendengar cerita berat temanmu, malamnya kamu biasanya…", [
    "Masih kepikiran sampai susah tidur",
    "Merasa masalahnya jadi tanggunganku juga",
    "Tetap peduli, tapi bisa istirahat dengan tenang",
    "Mencatat hal yang bisa kubantu besok, lalu tidur",
  ]),
  q(6, "energi", "Seminggu ini temanmu curhat setiap malam sampai larut. Kamu…", [
    "Tetap angkat, nggak enak kalau menolak",
    "Ikut kepikiran terus walau sudah selesai",
    "“Malam ini aku butuh istirahat, besok kita lanjut ya.”",
    "Atur waktu ngobrol yang pas buat berdua",
  ]),
  q(7, "arah", "Temanmu bilang: “Rasanya capek banget hidup kayak gini terus.” Kamu…", [
    "Ikut sedih dan menemani sampai dia tenang",
    "“Jangan ngomong gitu, banyak yang lebih susah.”",
    "Tetap tenang, tanya pelan “Capek yang seperti apa?” lalu ajak cari bantuan bareng",
    "Langsung kirim nomor layanan konseling",
  ]),
  q(8, "arah", "Masalah temanmu sudah berbulan-bulan dan makin berat. Kamu…", [
    "“Aku aja yang nemenin terus, nggak usah ke siapa-siapa.”",
    "Cari cara menyelesaikannya berdua dulu",
    "“Gimana kalau kita coba ngobrol ke BK atau psikolog? Aku temenin.”",
    "Carikan info layanan konseling kampus",
  ]),
];
