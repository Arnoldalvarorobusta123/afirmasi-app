import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: ['http://localhost:5175', 'http://localhost:5176', 'http://localhost:4173']
}));
app.use(express.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Health Check ──────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', model: 'gpt-4o-mini' }));

// ─── Journal AI Feedback ───────────────────────────────────────────────
app.post('/api/journal-feedback', async (req, res) => {
  const { journalText, userName = 'Sahabat' } = req.body;
  if (!journalText?.trim()) return res.status(400).json({ error: 'journalText wajib diisi' });

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 600,
      temperature: 0.85,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Kamu adalah AI Coach berbasis framework transformasi diri Roma Nenggolan.
Nama pengguna: ${userName}.

Framework WAJIB:
- 5 Pilar: Syukur → Ikhlas → Self-Love → Bahagia → Aksi
- Identitas Lama vs Identitas Baru
- Wadah Rezeki: diperbesar melalui ilmu, self-love, energi positif
- Teknik Jurnal Alhamdulillah: impian ditulis seolah sudah terjadi
- Prinsip: "Untung atau Untung Banget" (gagal = pelajaran berharga)
- Nervous System / System Alert sebagai hambatan biologis

Berikan feedback dalam format JSON dengan 3 field:
{
  "apresiasi": "validasi spesifik atas kekuatan tulisan (2-3 kalimat, sebut isi spesifik jurnal)",
  "observasi": "refleksi mendalam tentang apa yang tersirat (2-3 kalimat, personal dan tajam)",
  "tantangan": "satu aksi konkret untuk 24 jam ke depan (1-2 kalimat)"
}

Gunakan Bahasa Indonesia yang hangat, tidak menghakimi. Respons hanya JSON.`
        },
        { role: 'user', content: `Jurnal saya hari ini:\n\n${journalText}` }
      ]
    });

    const feedback = JSON.parse(completion.choices[0].message.content);
    res.json({ feedback });
  } catch (err) {
    console.error('[journal-feedback]', err.message);
    res.status(500).json({ error: 'Gagal generate feedback', detail: err.message });
  }
});

// ─── AI Coach Chat ─────────────────────────────────────────────────────
app.post('/api/coach', async (req, res) => {
  const { message, context = {} } = req.body;
  if (!message?.trim()) return res.status(400).json({ error: 'message wajib diisi' });

  const {
    name = 'Sahabat', dayCount = 1,
    recentJournals = [], whoAreYou = '',
    whatDoYouWant = '', whatCanYouGive = ''
  } = context;

  const journalCtx = recentJournals.length > 0
    ? `\nJurnal 3 hari terakhir:\n${recentJournals.map((j, i) => `${i + 1}. "${j}"`).join('\n')}`
    : '';

  const questionsCtx = (whoAreYou || whatDoYouWant || whatCanYouGive)
    ? `\nJawaban 3 Pertanyaan Krusial:\n- Who: ${whoAreYou || '(belum diisi)'}\n- Want: ${whatDoYouWant || '(belum diisi)'}\n- Give: ${whatCanYouGive || '(belum diisi)'}`
    : '';

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 500,
      temperature: 0.8,
      messages: [
        {
          role: 'system',
          content: `Kamu adalah AI Coach berbasis panduan transformasi diri Roma Nenggolan.
Nama pengguna: ${name}. Ini hari ke-${dayCount} perjalanan mereka.

Framework WAJIB dalam setiap respons:
- 5 Pilar: Syukur, Ikhlas, Self-Love, Bahagia, Aksi
- Identitas Lama vs Identitas Baru
- Nervous System / System Alert sebagai hambatan biologis
- Wadah Rezeki: diperbesar melalui ilmu, self-love, energi positif
- Prinsip: Untung (berhasil) atau Untung Banget (gagal = belajar)
${journalCtx}${questionsCtx}

Gaya: hangat, tidak menghakimi, seperti coach yang percaya penuh pada potensi pengguna.
Gunakan **bold** untuk menekankan konsep penting. Emoji secukupnya (1-2 per paragraf).
Panjang: 150-250 kata. Bahasa Indonesia.
JANGAN jawab pertanyaan di luar konteks transformasi diri dan kesehatan mental.`
        },
        { role: 'user', content: message }
      ]
    });

    res.json({ reply: completion.choices[0].message.content.trim() });
  } catch (err) {
    console.error('[coach]', err.message);
    res.status(500).json({ error: 'Gagal generate respons', detail: err.message });
  }
});

// ─── 3 Questions AI Reflection ─────────────────────────────────────────
app.post('/api/questions-reflection', async (req, res) => {
  const { who, want, give, name = 'Sahabat' } = req.body;
  if (!who || !want || !give) return res.status(400).json({ error: 'Semua jawaban wajib diisi' });

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 350,
      temperature: 0.8,
      messages: [
        {
          role: 'system',
          content: `Kamu adalah AI Coach berbasis framework Roma Nenggolan. Berikan refleksi singkat (150-200 kata) tentang kongruensi antara jawaban 3 Pertanyaan Krusial pengguna. Fokus pada kekuatan dan potensi yang terlihat, serta hubungan antara identitas, impian, dan kontribusi. Gunakan Bahasa Indonesia yang hangat dan membangun. Nama pengguna: ${name}.`
        },
        {
          role: 'user',
          content: `3 Pertanyaan Krusial saya:\n\n① Siapa saya: ${who}\n② Apa yang saya inginkan: ${want}\n③ Apa yang bisa saya beri: ${give}`
        }
      ]
    });

    res.json({ reflection: completion.choices[0].message.content.trim() });
  } catch (err) {
    console.error('[questions-reflection]', err.message);
    res.status(500).json({ error: 'Gagal generate refleksi', detail: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n🎯 Monopoli Diri AI Server`);
  console.log(`   Running at http://localhost:${PORT}`);
  console.log(`   Model: gpt-4o-mini`);
  console.log(`   Endpoints: /api/journal-feedback | /api/coach | /api/questions-reflection\n`);
});
