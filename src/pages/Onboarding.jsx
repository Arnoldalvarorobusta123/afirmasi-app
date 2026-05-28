import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PILLARS } from '../data/pillars';
import { generateId } from '../utils/helpers';
import { storage } from '../utils/storage';

export default function Onboarding() {
  const { saveProfile, setCurrentPage } = useApp();
  const [step, setStep] = useState('splash');
  const [form, setForm] = useState({ name: '', komitmen: '', reminderHour: 8 });
  const [questions, setQuestions] = useState({ who: '', want: '', give: '' });
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 400));
    saveProfile({
      userId: generateId(),
      name: form.name.trim(),
      komitmen: form.komitmen.trim(),
      reminderHour: form.reminderHour,
      createdAt: new Date().toISOString()
    });
    if (questions.who || questions.want || questions.give) {
      storage.setQuestions({
        whoAreYou: questions.who ? [{ text: questions.who, updatedAt: new Date().toISOString() }] : [],
        whatDoYouWant: questions.want ? [{ text: questions.want, updatedAt: new Date().toISOString() }] : [],
        whatCanYouGive: questions.give ? [{ text: questions.give, updatedAt: new Date().toISOString() }] : [],
        aiReflection: null
      });
    }
    setSaving(false);
  };

  if (step === 'splash') return (
    <div className="page-no-nav" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', textAlign: 'center', gap: 24 }}>
      <div className="fade-in" style={{ marginBottom: 8 }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>🎯</div>
        <h1 style={{ fontSize: 36, marginBottom: 8 }}>
          <span className="gradient-text">Monopoli</span>
          <br />Diri
        </h1>
        <p style={{ color: 'var(--text2)', maxWidth: 280, margin: '0 auto' }}>
          Perjalanan manifestasi & transformasi diri berbasis framework Roma Nenggolan
        </p>
      </div>
      <div className="card" style={{ maxWidth: 320, width: '100%' }}>
        <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
          Aplikasi ini akan membantumu membangun kebiasaan syukur, afirmasi, dan aksi nyata setiap hari.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {['🤲 5 Pilar Manifestasi', '📓 Jurnal Alhamdulillah', '🤖 AI Coach Personal', '📊 Tracking Progres'].map(f => (
            <div key={f} style={{ fontSize: 14, color: 'var(--emerald)', fontWeight: 500 }}>{f}</div>
          ))}
        </div>
      </div>
      <button className="btn btn-primary btn-lg btn-full" style={{ maxWidth: 320 }} onClick={() => setStep('form')}>
        Mulai Perjalananku →
      </button>
    </div>
  );

  if (step === 'form') return (
    <div className="page-no-nav" style={{ maxWidth: 440, margin: '0 auto', paddingTop: 48 }}>
      <div className="slide-up">
        <div style={{ marginBottom: 32 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setStep('splash')}>← Kembali</button>
          <h2 style={{ marginTop: 16, marginBottom: 8 }}>Kenalan dulu yuk 👋</h2>
          <p>Isi profil kamu agar pengalaman terasa lebih personal.</p>
        </div>
        <div className="stack-lg">
          <div>
            <label>Nama Panggilanmu</label>
            <input className="input" placeholder="Misal: Budi, Sari, Kak Rani…" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label>Satu Kalimat Komitmenmu</label>
            <textarea className="textarea" style={{ minHeight: 80 }} placeholder="Misal: Aku berkomitmen untuk menjadi versi terbaik diriku setiap hari…" value={form.komitmen} onChange={e => setForm(f => ({ ...f, komitmen: e.target.value }))} />
          </div>
          <div>
            <label>Jam Penggunaan Harian (Reminder)</label>
            <select className="input" value={form.reminderHour} onChange={e => setForm(f => ({ ...f, reminderHour: +e.target.value }))}>
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i}>{String(i).padStart(2, '0')}:00 {i < 12 ? 'pagi' : i < 15 ? 'siang' : i < 18 ? 'sore' : 'malam'}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          className="btn btn-primary btn-full btn-lg"
          style={{ marginTop: 32 }}
          disabled={!form.name.trim() || !form.komitmen.trim()}
          onClick={() => setStep('pillars')}
        >
          Lanjut — Kenali 5 Pilar →
        </button>
      </div>
    </div>
  );

  if (step === 'pillars') return (
    <div className="page-no-nav" style={{ paddingTop: 48 }}>
      <div className="slide-up">
        <button className="btn btn-ghost btn-sm" onClick={() => setStep('form')}>← Kembali</button>
        <h2 style={{ marginTop: 16, marginBottom: 4 }}>5 Pilar Manifestasi</h2>
        <p style={{ marginBottom: 24 }}>Inilah fondasi dari setiap perjalanan transformasimu. Urutannya penting.</p>
        <div className="pilar-swipe">
          {PILLARS.map(p => (
            <div key={p.id} className="pilar-slide">
              <div className="pillar-card" style={{ background: p.gradient, minHeight: 200 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>{p.icon}</div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.8, marginBottom: 4 }}>Pilar {p.order}</div>
                <h3 style={{ color: '#fff', marginBottom: 8 }}>{p.name}</h3>
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{p.shortDesc}</p>
              </div>
              <div className="card" style={{ marginTop: 8, fontSize: 13 }}>
                <p style={{ fontSize: 13 }}>{p.description.slice(0, 120)}…</p>
              </div>
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text3)', marginTop: 8 }}>← Geser untuk melihat semua pilar →</p>
        <button className="btn btn-primary btn-full btn-lg" style={{ marginTop: 24 }} onClick={() => setStep('questions')}>
          Lanjut — 3 Pertanyaan Krusial →
        </button>
      </div>
    </div>
  );

  if (step === 'questions') return (
    <div className="page-no-nav" style={{ paddingTop: 48 }}>
      <div className="slide-up">
        <button className="btn btn-ghost btn-sm" onClick={() => setStep('pillars')}>← Kembali</button>
        <h2 style={{ marginTop: 16, marginBottom: 4 }}>3 Pertanyaan Krusial</h2>
        <p style={{ marginBottom: 24 }}>Jawab sejujurnya. Ini fondasi identitas barumu. Bisa dilewati & diisi nanti.</p>
        <div className="stack-lg">
          <div>
            <label style={{ color: 'var(--emerald)', fontSize: 15, fontWeight: 700 }}>① Siapa Kamu Sebenarnya?</label>
            <p style={{ fontSize: 12, marginBottom: 8 }}>Bukan pekerjaan, bukan gelar — tapi esensi dirimu yang paling dalam.</p>
            <textarea className="textarea" placeholder="Aku adalah seseorang yang…" value={questions.who} onChange={e => setQuestions(q => ({ ...q, who: e.target.value }))} />
          </div>
          <div>
            <label style={{ color: 'var(--gold)', fontSize: 15, fontWeight: 700 }}>② Apa yang Kamu Inginkan?</label>
            <p style={{ fontSize: 12, marginBottom: 8 }}>Impian terbesarmu — tulis seolah sudah terjadi.</p>
            <textarea className="textarea" placeholder="Aku ingin / Aku sudah memiliki…" value={questions.want} onChange={e => setQuestions(q => ({ ...q, want: e.target.value }))} />
          </div>
          <div>
            <label style={{ color: 'var(--purple)', fontSize: 15, fontWeight: 700 }}>③ Apa yang Bisa Kamu Beri?</label>
            <p style={{ fontSize: 12, marginBottom: 8 }}>Kontribusi atau nilai unikmu untuk dunia sekitar.</p>
            <textarea className="textarea" placeholder="Aku bisa memberikan…" value={questions.give} onChange={e => setQuestions(q => ({ ...q, give: e.target.value }))} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={handleSaveProfile} disabled={saving}>
            Nanti saja
          </button>
          <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleSaveProfile} disabled={saving}>
            {saving ? <><div className="spinner" /> Menyimpan…</> : 'Masuk ke Dashboard 🚀'}
          </button>
        </div>
      </div>
    </div>
  );
}
