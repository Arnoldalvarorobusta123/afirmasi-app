import React, { useState, useEffect } from 'react';
import { storage } from '../utils/storage';
import { generateQuestionsReflection } from '../utils/ai';
import { useApp } from '../context/AppContext';

export default function CrucialQuestions() {
  const { setCurrentPage } = useApp();
  const [data, setData] = useState({ whoAreYou: [], whatDoYouWant: [], whatCanYouGive: [], aiReflection: null });
  const [editing, setEditing] = useState({ who: '', want: '', give: '' });
  const [loadingAI, setLoadingAI] = useState(false);
  const [showHistory, setShowHistory] = useState(null);

  useEffect(() => {
    const q = storage.getQuestions();
    setData(q);
    setEditing({
      who: q.whoAreYou?.[0]?.text || '',
      want: q.whatDoYouWant?.[0]?.text || '',
      give: q.whatCanYouGive?.[0]?.text || ''
    });
  }, []);

  const saveAnswers = async () => {
    const now = new Date().toISOString();
    const maxV = 5;
    const updated = {
      ...data,
      whoAreYou: [{ text: editing.who, updatedAt: now }, ...(data.whoAreYou || [])].slice(0, maxV),
      whatDoYouWant: [{ text: editing.want, updatedAt: now }, ...(data.whatDoYouWant || [])].slice(0, maxV),
      whatCanYouGive: [{ text: editing.give, updatedAt: now }, ...(data.whatCanYouGive || [])].slice(0, maxV),
    };
    storage.setQuestions(updated);
    setData(updated);

    if (editing.who && editing.want && editing.give && !data.aiReflection) {
      setLoadingAI(true);
      const reflection = await generateQuestionsReflection(editing.who, editing.want, editing.give);
      const withReflection = { ...updated, aiReflection: reflection };
      storage.setQuestions(withReflection);
      setData(withReflection);
      setLoadingAI(false);
    }
  };

  const QUESTIONS = [
    { key: 'who', field: 'whoAreYou', label: '① Siapa Kamu Sebenarnya?', color: 'var(--emerald)', placeholder: 'Aku adalah seseorang yang...', hint: 'Bukan pekerjaan atau gelar — tapi esensi terdalam dirimu.' },
    { key: 'want', field: 'whatDoYouWant', label: '② Apa yang Kamu Inginkan?', color: 'var(--gold)', placeholder: 'Aku ingin / Aku sudah memiliki...', hint: 'Tulis seolah sudah terwujud.' },
    { key: 'give', field: 'whatCanYouGive', label: '③ Apa yang Bisa Kamu Beri?', color: 'var(--purple)', placeholder: 'Aku bisa memberikan...', hint: 'Kontribusi & nilai unikmu untuk dunia.' },
  ];

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentPage('dashboard')}>← Beranda</button>
      </div>
      <h2 style={{ marginBottom: 4 }}>3 Pertanyaan Krusial</h2>
      <p style={{ marginBottom: 24 }}>Fondasi dari identitas barumu. Revisi kapan saja.</p>

      <div className="stack-lg">
        {QUESTIONS.map(q => (
          <div key={q.key} className="card" style={{ borderLeft: `4px solid ${q.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <label style={{ color: q.color, fontSize: 15, fontWeight: 700, margin: 0 }}>{q.label}</label>
              {data[q.field]?.length > 1 && (
                <button className="btn btn-ghost btn-sm" style={{ fontSize: 11 }} onClick={() => setShowHistory(showHistory === q.key ? null : q.key)}>
                  Riwayat ({data[q.field].length})
                </button>
              )}
            </div>
            <p style={{ fontSize: 12, marginBottom: 10 }}>{q.hint}</p>
            <textarea className="textarea" style={{ minHeight: 100 }} placeholder={q.placeholder}
              value={editing[q.key]} onChange={e => setEditing(prev => ({ ...prev, [q.key]: e.target.value }))}
            />
            {showHistory === q.key && (
              <div className="stack-sm" style={{ marginTop: 12 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)' }}>RIWAYAT REVISI</p>
                {data[q.field].slice(1).map((v, i) => (
                  <div key={i} className="card" style={{ padding: 12 }}>
                    <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>{new Date(v.updatedAt).toLocaleDateString('id-ID')}</p>
                    <p style={{ fontSize: 13, color: 'var(--text2)' }}>{v.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <button className="btn btn-primary btn-full btn-lg" style={{ marginTop: 24 }}
        disabled={!editing.who || !editing.want || !editing.give || loadingAI}
        onClick={saveAnswers}>
        {loadingAI ? <><div className="spinner" /> AI sedang merefleksikan…</> : '💾 Simpan Jawabanku'}
      </button>

      {data.aiReflection && (
        <div className="card fade-in" style={{ marginTop: 24, background: 'rgba(139,92,246,0.08)', borderColor: 'rgba(139,92,246,0.3)' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--purple)', marginBottom: 12 }}>🤖 REFLEKSI AI COACH</p>
          <p style={{ fontSize: 14, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{data.aiReflection}</p>
        </div>
      )}
    </div>
  );
}
