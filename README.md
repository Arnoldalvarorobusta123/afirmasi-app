# 🎯 Monopoli Diri

> Aplikasi Manifestasi & Transformasi Diri berbasis framework Roma Nenggolan

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react) ![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite) ![OpenAI](https://img.shields.io/badge/OpenAI-gpt--4o--mini-412991?logo=openai)

---

## Fitur

| Modul | Deskripsi |
|-------|-----------|
| 🚀 **Onboarding** | Profil personal + 5 Pilar intro + 3 Pertanyaan Krusial |
| 🏠 **Dashboard** | Sapaan + Quote harian + Streak + Wadah Rezeki meter |
| 📓 **Jurnal** | Manifestasi & Koreksi Diri + **AI Feedback real** (3 bagian) |
| 📿 **Afirmasi** | 10 default + custom + lifetime count + checklist kebiasaan |
| ⛩️ **5 Pilar** | Syukur → Ikhlas → Self-Love → Bahagia → Aksi (interaktif) |
| ❓ **3 Pertanyaan** | Who/Want/Give + riwayat revisi + **AI refleksi** |
| 🤖 **AI Coach** | Chat kontekstual dengan gpt-4o-mini (framework Roma Nenggolan) |
| 📊 **Progres** | Heatmap 30 hari + Wadah Rezeki trend 14 hari + statistik |

## Tech Stack

- **Frontend:** React 19 + Vite 8 + Vanilla CSS (dark mode premium)
- **Backend:** Express.js + OpenAI gpt-4o-mini
- **Storage:** localStorage (persistent, no backend needed for data)

## Cara Menjalankan

### 1. Install dependencies
```bash
npm install
```

### 2. Setup API Key
```bash
cp .env.example .env
# Edit .env dan isi OPENAI_API_KEY dengan key kamu
```

### 3. Jalankan (dua terminal)
```bash
# Terminal 1 — Frontend
npm run dev

# Terminal 2 — AI Backend
npm run server
```

Atau keduanya sekaligus:
```bash
npm run dev:all
```

- Frontend: http://localhost:5175
- AI Backend: http://localhost:3001

> **Note:** Tanpa API key, app tetap berfungsi dengan AI simulasi cerdas.

## Formula Wadah Rezeki

```
(Pilar aktif × 10) + (Jurnal terisi × 20) +
(Afirmasi ≥5 × 15) + (Kebiasaan ≥5 × 15) + (Rating positif × 10)
= Maks 100 poin/hari
```

## Lisensi

MIT — Dibuat dengan ❤️ untuk komunitas transformasi diri.
