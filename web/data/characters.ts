import type { Character, CharacterCode } from "@/lib/types";

/**
 * 16 karakter Gaya Menolong JiwAI (sumber: brief prompt 2 + "Data Karakter JiwAI.docx").
 * Relasi (Teman Seirama / Saling Melengkapi) dihitung otomatis di lib/quiz/score.ts.
 * Ilustrasi: components/character/shapes.tsx.
 */
export const characters: Character[] = [
  {
    code: "R-T-H-G", nama: "Teh Chamomile Hangat", julukan: "Si Pendengar Tenang", aksen: "#D9C9A3",
    hashtag: ["#PelanPelanAja", "#AkuDengerinKok"], bendaPenenang: "Selimut tipis",
    gaya: "Seperti secangkir teh hangat, kamu membuat teman merasa aman untuk bercerita tanpa terburu-buru.",
    blindSpot: "Kamu sering mendengar sampai lupa dirimu juga lelah, dan menyimpan semuanya sendiri.",
    kalimatKhas: "Aku di sini. Ceritain aja pelan-pelan.",
    hatiHati: "Bilang “iya” untuk curhat jam berapa pun.",
    latihanLabId: "curhat-malam",
    radarBawaan: { dgr: 85, val: 80, sol: 40, ten: 75, bts: 45, tny: 40 },
  },
  {
    code: "R-T-H-U", nama: "Teh Jahe Madu", julukan: "Si Penghangat Bijak", aksen: "#CDB48A",
    hashtag: ["#HangatTapiBerani", "#KitaCariBantuanBareng"], bendaPenenang: "Kaus kaki tebal",
    gaya: "Kamu mendengar dengan hangat, lalu pelan-pelan mengajak teman mencari bantuan yang lebih tepat.",
    blindSpot: "Saat energimu terkuras, kamu ingin cepat “menyerahkan” teman ke orang lain.",
    kalimatKhas: "Makasih udah cerita. Mau aku temenin ngobrol ke BK?",
    hatiHati: "Menyarankan bantuan karena kamu capek, bukan karena dia butuh.",
    latihanLabId: "sidang-gagal",
    radarBawaan: { dgr: 82, val: 78, sol: 48, ten: 72, bts: 42, tny: 72 },
  },
  {
    code: "R-T-J-G", nama: "Lilin Aromaterapi", julukan: "Si Penemani Hening", aksen: "#E3D5C3",
    hashtag: ["#HadirTanpaBanyakKata", "#TenangItuMenular"], bendaPenenang: "Teh melati",
    gaya: "Kamu menemani dengan tenang, tidak memaksa, dan tetap menjaga dirimu dengan baik.",
    blindSpot: "Kamu takut membuat teman tersinggung, jadi sering menghindari pertanyaan sulit seperti soal keamanannya.",
    kalimatKhas: "Nggak apa-apa diam dulu. Aku temenin.",
    hatiHati: "Menunggu terlalu lama saat ada tanda bahaya.",
    latihanLabId: "capek-hidup",
    radarBawaan: { dgr: 80, val: 76, sol: 42, ten: 82, bts: 78, tny: 38 },
  },
  {
    code: "R-T-J-U", nama: "Lampu Tidur Temaram", julukan: "Si Penjaga Malam", aksen: "#D6C6AE",
    hashtag: ["#TerangSecukupnya", "#TahuKapanMintaTolong"], bendaPenenang: "Lagu instrumental",
    gaya: "Kamu tenang, menjaga batas, dan peka kapan sebuah masalah butuh bantuan profesional.",
    blindSpot: "Kamu bisa terlalu cepat menyarankan BK atau psikolog, sehingga teman merasa dioper.",
    kalimatKhas: "Aku dengerin dulu, nanti kita pikirin bareng siapa yang bisa bantu.",
    hatiHati: "“Mending kamu cerita ke BK aja deh.”",
    latihanLabId: "sidang-gagal",
    radarBawaan: { dgr: 78, val: 72, sol: 50, ten: 80, bts: 76, tny: 80 },
  },
  {
    code: "R-S-H-G", nama: "Bantal Empuk", julukan: "Si Empati Murni", aksen: "#E8D8CC",
    hashtag: ["#PelukDulu", "#KamuNggakSendirian"], bendaPenenang: "Boneka kecil",
    gaya: "Kamu cepat merangkul. Teman merasa diterima apa adanya saat bersamamu.",
    blindSpot: "Kamu mudah ikut sedih dan panik, sampai sulit berpikir jernih.",
    kalimatKhas: "Sini, peluk dulu. Kamu nggak sendirian.",
    hatiHati: "Ikut menangis lebih keras dari yang curhat.",
    latihanLabId: "rundung-medsos",
    radarBawaan: { dgr: 72, val: 88, sol: 38, ten: 50, bts: 35, tny: 42 },
  },
  {
    code: "R-S-H-U", nama: "Selimut Rajut", julukan: "Si Pemeluk Sigap", aksen: "#DCC7B8",
    hashtag: ["#DekapDanJaga", "#AkuCariinBantuan"], bendaPenenang: "Cokelat hangat",
    gaya: "Kamu cepat merangkul dan sigap mencari pertolongan saat teman terlihat goyah.",
    blindSpot: "Rasa cemasmu membuatmu mendesak teman ke psikolog sebelum dia siap.",
    kalimatKhas: "Aku khawatir sama kamu. Boleh kita cari bantuan bareng?",
    hatiHati: "“Pokoknya hari ini kamu harus ke psikolog!”",
    latihanLabId: "capek-hidup",
    radarBawaan: { dgr: 70, val: 84, sol: 50, ten: 48, bts: 40, tny: 76 },
  },
  {
    code: "R-S-J-G", nama: "Termos Kopi Pagi", julukan: "Si Penyemangat", aksen: "#C7A27C",
    hashtag: ["#AyoBangkitLagi", "#SemangatPagi"], bendaPenenang: "Playlist pagi",
    gaya: "Kamu membawa energi hangat dan mampu mengembalikan tawa di tengah suasana berat.",
    blindSpot: "Kamu ingin teman cepat ceria, sehingga kadang berkata “udah, bersyukur aja” sebelum perasaannya didengar.",
    kalimatKhas: "Kamu udah sejauh ini, keren banget lho.",
    hatiHati: "“Masih banyak yang lebih susah dari kamu.”",
    latihanLabId: "sidang-gagal",
    radarBawaan: { dgr: 62, val: 70, sol: 55, ten: 58, bts: 74, tny: 45 },
  },
  {
    code: "R-S-J-U", nama: "Botol Air Lemon", julukan: "Si Penyegar", aksen: "#D8CF9A",
    hashtag: ["#SegarLagiYuk", "#MintaTolongItuKeren"], bendaPenenang: "Jalan sore",
    gaya: "Kamu menyemangati teman untuk berani mencari bantuan, tanpa membuatnya merasa lemah.",
    blindSpot: "Ajakanmu bisa terdengar meremehkan, seolah psikolog adalah jalan pintas agar masalah cepat selesai.",
    kalimatKhas: "Minta bantuan itu tanda kamu kuat, bukan lemah.",
    hatiHati: "“Udah, ke psikolog aja biar cepet beres.”",
    latihanLabId: "pinjol",
    radarBawaan: { dgr: 64, val: 68, sol: 58, ten: 56, bts: 72, tny: 78 },
  },
  {
    code: "L-T-H-G", nama: "Buku Jurnal", julukan: "Si Pemikir Teliti", aksen: "#B9A88C",
    hashtag: ["#SemuaAdaPolanya", "#PelanTapiPasti"], bendaPenenang: "Pena favorit",
    gaya: "Kamu mendengar dengan teliti dan membantu teman merapikan pikirannya yang kusut.",
    blindSpot: "Kamu membawa masalah teman sampai ke kepala sendiri, lalu ikut overthinking.",
    kalimatKhas: "Yuk kita urai satu-satu, mana yang paling berat?",
    hatiHati: "Memikirkan solusi teman sampai jam 2 pagi.",
    latihanLabId: "pinjol",
    radarBawaan: { dgr: 78, val: 58, sol: 80, ten: 72, bts: 42, tny: 45 },
  },
  {
    code: "L-T-H-U", nama: "Pembatas Buku", julukan: "Si Penanda Jeda", aksen: "#AE9F86",
    hashtag: ["#JedaDuluYa", "#AdaJalurnya"], bendaPenenang: "Buku tipis",
    gaya: "Kamu teliti mencarikan jalur bantuan yang paling tepat untuk masalah teman.",
    blindSpot: "Kamu sibuk mencari info layanan sampai lupa menemani perasaannya saat itu.",
    kalimatKhas: "Aku bantu cariin layanan yang cocok, tapi sekarang aku dengerin kamu dulu.",
    hatiHati: "Mengirim 5 tautan layanan sebelum bertanya kabar.",
    latihanLabId: "curhat-malam",
    radarBawaan: { dgr: 70, val: 55, sol: 82, ten: 70, bts: 45, tny: 80 },
  },
  {
    code: "L-T-J-G", nama: "Lampu Senter Kecil", julukan: "Si Pemandu Lembut", aksen: "#CFC89A",
    hashtag: ["#SatuLangkahDulu", "#TerangPelanPelan"], bendaPenenang: "Jam meja",
    gaya: "Kamu tenang dan logis. Masalah besar terasa lebih ringan setelah kamu pecah jadi langkah kecil.",
    blindSpot: "Saat teman butuh dipeluk, kamu justru menawarkan rencana. Kamu bisa terkesan dingin.",
    kalimatKhas: "Oke, langkah pertama yang paling mungkin apa?",
    hatiHati: "Langsung membuat daftar sebelum bertanya perasaannya.",
    latihanLabId: "rundung-medsos",
    radarBawaan: { dgr: 70, val: 52, sol: 85, ten: 80, bts: 78, tny: 48 },
  },
  {
    code: "L-T-J-U", nama: "Peta Lipat", julukan: "Si Pembaca Jalan", aksen: "#BFC4A0",
    hashtag: ["#RuteJelas", "#PelanTapiTerarah"], bendaPenenang: "Kopi susu dingin",
    gaya: "Kamu rapi menyusun langkah, termasuk kapan dan ke mana teman perlu dirujuk.",
    blindSpot: "Caramu bisa terasa formal, seperti petugas yang mengisi formulir.",
    kalimatKhas: "Kita bikin rencana kecil, ya. Kalau perlu, aku tahu harus ke mana.",
    hatiHati: "“Prosedurnya begini: pertama, kedua, ketiga…”",
    latihanLabId: "sidang-gagal",
    radarBawaan: { dgr: 66, val: 50, sol: 84, ten: 78, bts: 76, tny: 82 },
  },
  {
    code: "L-S-H-G", nama: "Payung Teduh", julukan: "Si Pelindung Praktis", aksen: "#A3B18A",
    hashtag: ["#AkuJagainKamu", "#SiapSiagaHujan"], bendaPenenang: "Jas hujan lipat",
    gaya: "Kamu cepat sigap melindungi dan langsung bergerak mencari jalan keluar nyata.",
    blindSpot: "Kamu terburu-buru menyodorkan solusi dan sering mengambil alih masalah teman sebagai milikmu.",
    kalimatKhas: "Tenang, biar aku bantu urus.",
    hatiHati: "Menyelesaikan masalah yang belum diminta.",
    latihanLabId: "curhat-malam",
    radarBawaan: { dgr: 58, val: 55, sol: 85, ten: 52, bts: 40, tny: 50 },
  },
  {
    code: "L-S-H-U", nama: "Kotak P3K", julukan: "Si Siaga Pertama", aksen: "#B7BF9F",
    hashtag: ["#SiagaSatu", "#PertolonganPertama"], bendaPenenang: "Plester lucu",
    gaya: "Kamu sigap bertindak dan cepat menghubungkan teman ke bantuan yang tepat.",
    blindSpot: "Karena ingin cepat menolong, kamu bisa melapor ke BK atau orang tua tanpa persetujuan teman.",
    kalimatKhas: "Aku mau bantu. Boleh aku hubungi seseorang yang bisa nolong?",
    hatiHati: "Langsung bercerita ke orang lain tanpa izin.",
    latihanLabId: "rundung-medsos",
    radarBawaan: { dgr: 56, val: 54, sol: 80, ten: 50, bts: 42, tny: 82 },
  },
  {
    code: "L-S-J-G", nama: "Kompas Saku", julukan: "Si Penunjuk Arah", aksen: "#8A9A6B",
    hashtag: ["#LangsungAjaYa", "#ArahnyaJelas"], bendaPenenang: "Sepatu jalan pagi",
    gaya: "Kamu jujur, tegas, dan cepat memberi arah saat teman kebingungan.",
    blindSpot: "Niat baikmu mudah terdengar seperti ceramah atau penghakiman.",
    kalimatKhas: "Aku jujur ya, menurutku pilihan terbaiknya ini.",
    hatiHati: "“Makanya, dari awal kan udah aku bilang.”",
    latihanLabId: "pinjol",
    radarBawaan: { dgr: 50, val: 45, sol: 88, ten: 60, bts: 76, tny: 55 },
  },
  {
    code: "L-S-J-U", nama: "Peluit Kecil", julukan: "Si Penjaga Garis", aksen: "#7E8C63",
    hashtag: ["#TahuBatas", "#JalurnyaJelas"], bendaPenenang: "Sepeda sore",
    gaya: "Kamu tegas menjaga batas diri dan tahu persis jalur bantuan yang tersedia.",
    blindSpot: "Ketegasanmu bisa terdengar seperti penolakan: “itu bukan ranahku, ke BK aja.”",
    kalimatKhas: "Aku peduli, dan aku mau kamu dapat bantuan yang paling pas.",
    hatiHati: "Menutup obrolan dengan nomor layanan saja.",
    latihanLabId: "capek-hidup",
    radarBawaan: { dgr: 52, val: 48, sol: 80, ten: 62, bts: 85, tny: 84 },
  },
];

export const characterMap = Object.fromEntries(characters.map((c) => [c.code, c])) as Record<
  CharacterCode,
  Character
>;

export const getCharacter = (code: string): Character | undefined =>
  characterMap[code.toUpperCase() as CharacterCode];

/** Arti huruf kode, untuk tooltip di halaman hasil. */
export const codeLegend = [
  { sumbu: "Fokus", huruf: { R: "Rasa", L: "Langkah" } },
  { sumbu: "Tempo", huruf: { T: "Tenang", S: "Sigap" } },
  { sumbu: "Energi", huruf: { H: "Hanyut", J: "Jaga" } },
  { sumbu: "Arah", huruf: { G: "Rangkul", U: "Rujuk" } },
] as const;

/** Enam dimensi radar "Kekuatanmu" (urutan searah jarum jam dari atas). */
export const dimensions = [
  { key: "dgr", label: "Mendengar" },
  { key: "val", label: "Validasi Rasa" },
  { key: "sol", label: "Arah Solusi" },
  { key: "ten", label: "Ketenangan" },
  { key: "bts", label: "Batas Diri" },
  { key: "tny", label: "Berani Bertanya" },
] as const;
