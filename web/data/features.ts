/** Konten statis: menu Beranda, panduan orang tua, kontak krisis. */

export const menuCards = [
  { href: "/lab", icon: "flask", nama: "Lab Penjaga Sebaya", baris: "Latih respons lewat simulasi.", label: "Fitur Utama" },
  { href: "/cerita", icon: "messages", nama: "Co-Pilot Empati", baris: "Ngobrol dengan teman terlatih.", label: "Ruang Cerita" },
  { href: "/reda", icon: "leaf", nama: "Ruang Reda 7 Menit", baris: "Tenangkan pikiran sejenak.", label: "Tanpa Login" },
  { href: "/jembatan", icon: "home", nama: "Jembatan Meja Makan", baris: "Rangkai pesan untuk orang tua.", label: "Keluarga" },
] as const;

/* ---------- Jembatan ---------- */

export const panduanOrangTua = [
  { judul: "Menyimak tanpa memotong", isi: "Biarkan anak selesai bercerita." },
  { judul: "Tidak membandingkan", isi: "Hindari “dulu Mama lebih susah”." },
  { judul: "Validasi dulu, saran kemudian", isi: "“Kedengarannya berat ya, Nak.”" },
];

/* ---------- Kartu Krisis ---------- */
export const kontakKrisis = [
  { nama: "Healing119", detail: "Telepon 119 ext. 8", href: "tel:119" },
  { nama: "SAPA 129", detail: "Layanan perempuan & anak", href: "tel:129" },
  { nama: "Darurat 112", detail: "Gawat darurat nasional", href: "tel:112" },
  { nama: "Satgas PPKPT / Guru BK", detail: "Kontak kampus atau sekolahmu", href: "#" },
] as const;
