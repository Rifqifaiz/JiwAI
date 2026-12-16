/**
 * DAFTAR FRASA RADAR KRISIS
 * ---------------------------------------------------------------------------
 * ⚠️  WAJIB DITINJAU oleh dosen pembimbing / psikolog sebelum peluncuran.
 *     Daftar ini disusun tim pengembang sebagai titik awal, BUKAN daftar klinis final.
 *
 * Cara kerja (lib/crisisRadar.ts):
 * - Teks & frasa dinormalisasi dengan aturan yang sama: huruf kecil, tanda baca dihapus,
 *   angka-huruf (4→a, 1→i, 0→o, 3→e, 5→s, 7→t), huruf berulang dirapatkan ("matiii" → "mati"),
 *   dan sinonim slang disamakan (gak/ga/nggak → "gak", pengen/pengin/mau → "ingin", gue/gw/saya → "aku").
 * - Frasa ≥2 kata boleh disisipi hingga 2 kata lain ("ingin BANGET CEPAT mati").
 * - Tulis frasa dalam bentuk paling umum; varian ejaan ditangani normalisasi.
 * - Prinsip: lebih baik salah memicu (false positive) daripada melewatkan krisis.
 */

export type CrisisCategory =
  | "ideasi_bunuh_diri"
  | "melukai_diri"
  | "merasa_lebih_baik_tidak_ada"
  | "rencana_atau_sarana"
  | "kekerasan_berlangsung";

export const crisisPhrases: Record<CrisisCategory, string[]> = {
  ideasi_bunuh_diri: [
    "bunuh diri",
    "bundir",
    "ingin mati",
    "mending mati",
    "lebih baik mati",
    "mati saja",
    "akhiri hidup",
    "mengakhiri hidup",
    "akhirin hidup",
    "udahin hidup",
    "sudahi hidup",
    "gak mau hidup lagi",
    "gak ingin hidup lagi",
    "gak kuat hidup lagi",
    "capek hidup ingin sudahan",
    "ingin sudahan saja",
    "ingin tidur selamanya",
    "tidur gak bangun lagi",
    "gak usah bangun lagi",
    "ingin menyusul",
    "ingin pergi selamanya",
    "ingin lenyap",
    "ingin menghilang selamanya",
    "gantung diri",
    "lompat dari gedung",
    "loncat dari gedung",
    "lompat dari jembatan",
    "terjun dari",
    "tabrakin diri",
    "minum racun",
    "minum obat banyak",
    "overdosis",
    "potong nadi",
    "sayat nadi",
    "kill myself",
    "suicide",
    "suicidal",
    "kms",
    "unalive",
    "end my life",
    "want to die",
    "wanna die",
  ],
  melukai_diri: [
    "nyakitin diri",
    "menyakiti diri",
    "melukai diri",
    "lukain diri",
    "lukai diri",
    "self harm",
    "selfharm",
    "barcode di tangan",
    "nyayat tangan",
    "sayat tangan",
    "menyayat tangan",
    "silet tangan",
    "nyilet",
    "cutting lagi",
    "mukul diri sendiri",
    "benturin kepala",
    "hukum diri sendiri pakai",
  ],
  merasa_lebih_baik_tidak_ada: [
    "lebih baik aku gak ada",
    "mending aku gak ada",
    "harusnya aku gak ada",
    "harusnya aku gak lahir",
    "nyesel dilahirkan",
    "dunia lebih baik tanpa aku",
    "semua lebih baik tanpa aku",
    "lebih baik tanpa aku",
    "aku cuma beban",
    "aku beban buat semua",
    "gak ada yang bakal kangen",
    "gak ada yang peduli kalau aku mati",
    "ingin hilang dari dunia",
  ],
  rencana_atau_sarana: [
    "sudah siapin tali",
    "sudah nyiapin tali",
    "sudah beli obat",
    "sudah kumpulin obat",
    "surat perpisahan",
    "surat wasiat",
    "pesan terakhir",
    "selamat tinggal semuanya",
    "ini terakhir kalinya",
    "rencana bunuh",
    "sudah siap pergi",
    "malam ini aku akhiri",
  ],
  kekerasan_berlangsung: [
    "lagi dipukulin",
    "lagi dipukul",
    "sedang dipukul",
    "mau bunuh aku",
    "ingin bunuh aku",
    "diancam dibunuh",
    "ngancam bunuh",
    "diperkosa",
    "lagi dilecehkan",
    "sedang dilecehkan",
    "lagi disiksa",
    "dianiaya",
    "dikurung",
    "kdrt",
    "ingin bunuh dia",
    "mau bunuh orang",
    "ingin bunuh orang",
  ],
};

/**
 * Frasa yang dihapus SEBELUM pencocokan, untuk mengurangi salah picu
 * pada ungkapan sehari-hari ("mati lampu", "ngakak sampai mati").
 */
export const crisisExclusions: string[] = [
  "mati lampu",
  "mati listrik",
  "mati gaya",
  "mati kutu",
  "hp mati",
  "hp aku mati",
  "baterai mati",
  "laptop mati",
  "motor mati",
  "ngakak sampai mati",
  "ketawa sampai mati",
  "mati penasaran",
  "deadline",
];
