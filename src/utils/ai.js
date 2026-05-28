// AI integration — calls backend proxy first, falls back to simulation
import { storage } from './storage.js';
import { getLastNDays } from './helpers.js';

const BACKEND_URL = 'http://localhost:3001';


// ─── Check if backend is reachable ────────────────────────────────────
let backendAvailable = null; // null = unknown, true/false = checked

const checkBackend = async () => {
  if (backendAvailable !== null) return backendAvailable;
  try {
    const res = await fetch(`${BACKEND_URL}/health`, { signal: AbortSignal.timeout(2000) });
    backendAvailable = res.ok;
  } catch {
    backendAvailable = false;
  }
  return backendAvailable;
};

// ─── JOURNAL FEEDBACK ─────────────────────────────────────────────────
const JOURNAL_FEEDBACK_FALLBACK = [
  {
    apresiasi: (j) => `Tulisanmu hari ini memancarkan energi yang sangat kuat. Cara kamu mengungkapkan "${j.slice(0, 60)}..." menunjukkan bahwa kamu benar-benar hadir dan sadar dalam hidupmu.`,
    observasi: () => `Ada kualitas kejujuran yang mendalam dalam tulisanmu. Aku bisa merasakan bahwa kamu sedang dalam proses bergeser dari identitas lama menuju identitas baru yang lebih selaras dengan impianmu.`,
    tantangan: () => `Tantangan 24 jam ke depan: lakukan satu hal kecil yang "versi terbaikmu" akan lakukan — tapi selama ini kamu tunda. Tidak perlu sempurna, cukup mulai.`
  },
  {
    apresiasi: (j) => `Luar biasa! Kamu telah melakukan sesuatu yang hanya dilakukan sebagian kecil orang — kamu menuliskan impianmu. Setiap kata yang kamu tulis adalah cetak biru untuk masa depanmu.`,
    observasi: () => `Di antara baris-baris tulisanmu, aku melihat seseorang yang sedang belajar mempercayai dirinya sendiri kembali. Setiap kali kamu duduk dan menulis, kamu memberi sinyal kepada nervous system-mu bahwa kamu aman untuk bermimpi besar.`,
    tantangan: () => `Tantangan 24 jam ke depan: ucapkan kalimat ini 3x sebelum tidur — "Aku adalah seseorang yang layak menerima semua kebaikan yang datang padaku."`
  }
];

export const generateJournalFeedback = async (journalText, userName = '') => {
  const isBackend = await checkBackend();

  if (isBackend) {
    try {
      const res = await fetch(`${BACKEND_URL}/api/journal-feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ journalText, userName }),
        signal: AbortSignal.timeout(20000)
      });
      if (res.ok) {
        const data = await res.json();
        return data.feedback;
      }
    } catch (e) {
      console.warn('[AI] Backend error, using fallback:', e.message);
      backendAvailable = false;
    }
  }

  // Fallback simulation
  await new Promise(r => setTimeout(r, 1200 + Math.random() * 800));
  const tpl = JOURNAL_FEEDBACK_FALLBACK[Math.floor(Math.random() * JOURNAL_FEEDBACK_FALLBACK.length)];
  return {
    apresiasi: tpl.apresiasi(journalText),
    observasi: tpl.observasi(journalText),
    tantangan: tpl.tantangan(journalText)
  };
};

// ─── AI COACH CHAT ────────────────────────────────────────────────────
const COACH_FALLBACK = [
  `Terima kasih sudah berbagi ini denganku. Yang kamu rasakan itu valid — dan justru itu menunjukkan bahwa kamu sedang dalam proses transformasi yang nyata.\n\nDalam framework Roma Nenggolan, kondisi seperti ini biasanya terjadi ketika **identitas lama** dan **identitas baru** sedang bersaing. Nervous system-mu masih belajar bahwa kondisi baru ini aman.\n\nSatu langkah yang bisa kamu coba hari ini: pilih satu **Pilar Manifestasi** yang paling berat, dan lakukan satu aksi kecil yang merepresentasikan pilar itu — bukan karena harus, tapi karena kamu *memilih* untuk tumbuh.\n\nIngat: **Untung atau Untung Banget.** Tidak ada yang sia-sia dalam perjalananmu. 💗`,
  `Aku mendengarmu. Dan aku ingin kamu tahu — pertanyaan yang kamu ajukan ini membuktikan bahwa kamu sedang tumbuh 🌱\n\nDalam konsep **Wadah Rezeki**, tantangan yang kamu hadapi bukan hambatan — ini adalah *ujian kapasitas*. Semakin besar ujianmu, semakin besar wadah yang sedang dibentuk.\n\nCoba refleksikan: **Apa satu hal yang bisa kamu syukuri dari situasi ini, meski terasa sulit?** Syukur bukan berarti pura-pura bahagia — syukur adalah menemukan pelajaran di balik setiap kondisi.\n\nKamu lebih kuat dari yang kamu kira. 🌟`,
];

export const generateCoachResponse = async (userMessage, context = {}) => {
  const isBackend = await checkBackend();

  if (isBackend) {
    try {
      // Build recent journals context from storage
      const last3Days = getLastNDays(3);
      const recentJournals = last3Days.flatMap(d =>
        storage.getJournals(d).slice(0, 1).map(j => j.content?.slice(0, 200))
      ).filter(Boolean);

      const questions = storage.getQuestions();

      const res = await fetch(`${BACKEND_URL}/api/coach`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          context: {
            name: context.name,
            dayCount: context.dayCount,
            recentJournals,
            whoAreYou: questions.whoAreYou?.[0]?.text || '',
            whatDoYouWant: questions.whatDoYouWant?.[0]?.text || '',
            whatCanYouGive: questions.whatCanYouGive?.[0]?.text || '',
            activePillars: context.activePillars || []
          }
        }),
        signal: AbortSignal.timeout(20000)
      });
      if (res.ok) {
        const data = await res.json();
        return data.reply;
      }
    } catch (e) {
      console.warn('[AI Coach] Backend error, using fallback:', e.message);
      backendAvailable = false;
    }
  }

  await new Promise(r => setTimeout(r, 1000 + Math.random() * 1000));
  return COACH_FALLBACK[Math.floor(Math.random() * COACH_FALLBACK.length)];
};

// ─── 3 QUESTIONS REFLECTION ───────────────────────────────────────────
export const generateQuestionsReflection = async (who, want, give, name = '') => {
  const isBackend = await checkBackend();

  if (isBackend) {
    try {
      const res = await fetch(`${BACKEND_URL}/api/questions-reflection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ who, want, give, name }),
        signal: AbortSignal.timeout(20000)
      });
      if (res.ok) {
        const data = await res.json();
        return data.reflection;
      }
    } catch (e) {
      console.warn('[AI Questions] Backend error, using fallback:', e.message);
      backendAvailable = false;
    }
  }

  await new Promise(r => setTimeout(r, 1500));
  return `Melihat ketiga jawabanmu, aku melihat seseorang yang sudah memiliki **kejelasan** tentang siapa dirinya dan apa yang ia inginkan.\n\nAda **kongruensi** yang indah antara identitas yang ingin kamu bangun, impian yang kamu kejar, dan nilai yang ingin kamu berikan.\n\nYang paling kuat adalah bagian "Apa yang bisa kamu beri" — karena di sanalah terletak kunci utama manifestasi. Ketika kamu fokus pada **kontribusi**, bukan sekadar penerimaan, wadah rezekimu otomatis membesar.\n\nPerjalananmu sudah dimulai. Jalani satu hari dalam satu waktu. 💗`;
};
