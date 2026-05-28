// Bank 30 quote harian dari framework Roma Nenggolan
export const QUOTES = [
  {
    id: 1,
    text: "Kamu tidak sedang berjuang. Kamu sedang berproses menjadi versi terbaik dirimu.",
    author: "Roma Nenggolan"
  },
  {
    id: 2,
    text: "Alhamdulillah atas semua yang sudah ada, karena syukur adalah pintu gerbang kelimpahan.",
    author: "Monopoli Diri"
  },
  {
    id: 3,
    text: "Identitas barumu dimulai dari keputusan hari ini, bukan dari kondisi kemarin.",
    author: "Roma Nenggolan"
  },
  {
    id: 4,
    text: "Wadah rezekimu sebesar kapasitas dirimu. Perbesar dirimu, perbesar wadhamu.",
    author: "Monopoli Diri"
  },
  {
    id: 5,
    text: "Self-love bukan egois. Self-love adalah fondasi dari semua cinta yang bisa kamu beri.",
    author: "Roma Nenggolan"
  },
  {
    id: 6,
    text: "Gagal itu untung banget — kamu dapat pelajaran yang tidak bisa dibeli dengan harga apapun.",
    author: "Roma Nenggolan"
  },
  {
    id: 7,
    text: "Impianmu bukan terlalu besar. Kamu hanya perlu menjadi orang yang cukup besar untuk menerimanya.",
    author: "Monopoli Diri"
  },
  {
    id: 8,
    text: "Ikhlas bukan menyerah. Ikhlas adalah melepaskan beban yang bukan milikmu.",
    author: "Roma Nenggolan"
  },
  {
    id: 9,
    text: "Setiap hari yang kamu jalani dengan penuh syukur adalah investasi untuk masa depanmu.",
    author: "Monopoli Diri"
  },
  {
    id: 10,
    text: "Nervous system-mu belajar dari pengulangan. Ulangi yang baik, dan kebaikan akan menjadi defaultmu.",
    author: "Roma Nenggolan"
  },
  {
    id: 11,
    text: "Kamu layak bahagia tanpa alasan apapun. Bahagia adalah hak, bukan hadiah.",
    author: "Roma Nenggolan"
  },
  {
    id: 12,
    text: "Aksi kecil yang konsisten mengalahkan rencana besar yang hanya ada di kepala.",
    author: "Monopoli Diri"
  },
  {
    id: 13,
    text: "Energi yang kamu pancarkan adalah magnet yang menarik realitamu.",
    author: "Roma Nenggolan"
  },
  {
    id: 14,
    text: "Saat kamu bersyukur, alam semesta berkata: 'Ini baru awalnya.'",
    author: "Monopoli Diri"
  },
  {
    id: 15,
    text: "Tutup mata dari realita negatif bukan berarti lari. Itu berarti kamu memilih fokusmu.",
    author: "Roma Nenggolan"
  },
  {
    id: 16,
    text: "Identitas lamamu bukan kamu. Itu hanya program lama yang belum di-update.",
    author: "Roma Nenggolan"
  },
  {
    id: 17,
    text: "Manifestasi tanpa aksi adalah lamunan. Aksi tanpa manifestasi adalah kerja keras tanpa arah.",
    author: "Monopoli Diri"
  },
  {
    id: 18,
    text: "Kamu tidak harus terlihat kuat setiap hari. Tapi kamu harus terus melangkah setiap hari.",
    author: "Roma Nenggolan"
  },
  {
    id: 19,
    text: "Orang yang paling kaya adalah orang yang merasa cukup dan terus bertumbuh.",
    author: "Monopoli Diri"
  },
  {
    id: 20,
    text: "Jurnal adalah percakapan terjujur antara kamu dan semestamu.",
    author: "Roma Nenggolan"
  },
  {
    id: 21,
    text: "Setiap afirmasi yang kamu ucapkan adalah perintah kepada alam bawah sadarmu.",
    author: "Monopoli Diri"
  },
  {
    id: 22,
    text: "Perbedaan orang sukses dan tidak sukses: orang sukses melakukan yang tidak ingin dilakukan.",
    author: "Roma Nenggolan"
  },
  {
    id: 23,
    text: "Kamu tidak butuh kondisi sempurna untuk mulai. Mulai dulu, sempurnakan di jalan.",
    author: "Monopoli Diri"
  },
  {
    id: 24,
    text: "Memberi adalah cara tercepat untuk membuka aliran rezekimu.",
    author: "Roma Nenggolan"
  },
  {
    id: 25,
    text: "Hari ini mungkin berat. Tapi kamu sudah melewati 100% hari-hari berat sebelumnya.",
    author: "Monopoli Diri"
  },
  {
    id: 26,
    text: "Self-love dimulai dari hal kecil: tidur cukup, makan teratur, berbicara baik pada diri sendiri.",
    author: "Roma Nenggolan"
  },
  {
    id: 27,
    text: "Impianmu sudah ada. Yang perlu kamu kerjakan adalah dirimu yang layak menerimanya.",
    author: "Monopoli Diri"
  },
  {
    id: 28,
    text: "Kebahagiaan bukan tujuan akhir. Kebahagiaan adalah kendaraan menuju tujuanmu.",
    author: "Roma Nenggolan"
  },
  {
    id: 29,
    text: "Tidak ada yang namanya terlambat. Pohon terbaik ditanam 20 tahun lalu, pohon kedua terbaik: hari ini.",
    author: "Monopoli Diri"
  },
  {
    id: 30,
    text: "Perjalananmu unik. Jangan bandingkan babak 1 hidupmu dengan babak 3 hidup orang lain.",
    author: "Roma Nenggolan"
  }
];

export const getDailyQuote = () => {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
  );
  return QUOTES[dayOfYear % QUOTES.length];
};
