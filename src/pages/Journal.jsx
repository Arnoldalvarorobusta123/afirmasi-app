import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { storage } from '../utils/storage';
import { generateJournalFeedback } from '../utils/ai';
import { formatDateDisplay, truncate, getLastNDays } from '../utils/helpers';

export default function Journal() {
  const { saveJournal, updateJournalRating, todayJournals, today } = useApp();
  const [tab, setTab] = useState('write'); // write | history
  const [type, setType] = useState('manifestasi'); // manifestasi | koreksi
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [savedEntry, setSavedEntry] = useState(null);
  const [historyFilter, setHistoryFilter] = useState('7');
  const [expandedEntry, setExpandedEntry] = useState(null);

  const handleSave = async () => {
    if (!content.trim() || loading) return;
    setLoading(true);
    setFeedback(null);
    try {
      const fb = await generateJournalFeedback(content);
      const entry = saveJournal({ type, content, aiFeedback: fb, feedbackRating: null });
      setSavedEntry(entry);
      setFeedback(fb);
      setContent('');
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  // Get history
  const getHistoryDates = () => {
    const n = historyFilter === '7' ? 7 : historyFilter === '30' ? 30 : 365;
    return getLastNDays(n).filter(d => d <= today);
  };

  const historyEntries = getHistoryDates().flatMap(d => {
    const entries = d === today ? todayJournals || [] : storage.getJournals(d);
    return entries.map(e => ({ ...e, date: d }));
  }).reverse();

  return (
    <div className="page">
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {['write', 'history'].map(t => (
          <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setTab(t)}>
            {t === 'write' ? '✍️ Tulis' : '📚 Riwayat'}
          </button>
        ))}
      </div>

      {tab === 'write' && (
        <div className="fade-in">
          <h2 style={{ marginBottom: 4 }}>Jurnal Hari Ini</h2>
          <p style={{ marginBottom: 20 }}>Tulis dengan jujur dan penuh syukur.</p>

          {/* Type selector */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            {[
              { id: 'manifestasi', label: '🌟 Manifestasi', desc: 'Alhamdulillah...' },
              { id: 'koreksi', label: '🔍 Koreksi Diri', desc: 'Pola pikir lama...' }
            ].map(t => (
              <button key={t.id} onClick={() => setType(t.id)}
                className="card" style={{ flex: 1, border: `2px solid ${type === t.id ? 'var(--emerald)' : 'var(--card-border)'}`, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', background: type === t.id ? 'rgba(16,185,129,0.08)' : 'var(--card)' }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{t.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{t.desc}</div>
              </button>
            ))}
          </div>

          {/* Prompt */}
          <div className="card" style={{ marginBottom: 12, background: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.2)' }}>
            <p style={{ fontSize: 13, color: 'var(--emerald)' }}>
              {type === 'manifestasi'
                ? '💡 Mulai dengan "Alhamdulillah..." dan ceritakan impianmu seolah sudah terjadi.'
                : '💡 Tuliskan pola pikir lama yang ingin kamu kenali dan ganti dengan yang baru.'}
            </p>
          </div>

          <textarea className="textarea" style={{ minHeight: 180, marginBottom: 16 }}
            placeholder={type === 'manifestasi' ? 'Alhamdulillah, hari ini aku bersyukur karena...' : 'Aku menyadari pola pikir lama ku adalah...'}
            value={content} onChange={e => setContent(e.target.value)}
          />

          <button className="btn btn-primary btn-full" disabled={!content.trim() || loading} onClick={handleSave}>
            {loading ? <><div className="spinner" /> AI sedang membaca jurnalmu…</> : '💾 Simpan & Dapatkan Feedback AI'}
          </button>

          {/* AI Feedback */}
          {feedback && savedEntry && (
            <div className="fade-in" style={{ marginTop: 24 }}>
              <h3 style={{ marginBottom: 16 }}>✨ Feedback AI Coach</h3>
              <div className="stack">
                <div className="feedback-section feedback-apresiasi">
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--emerald)', marginBottom: 6 }}>💚 APRESIASI</p>
                  <p style={{ fontSize: 14 }}>{feedback.apresiasi}</p>
                </div>
                <div className="feedback-section feedback-observasi">
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--purple)', marginBottom: 6 }}>🔮 OBSERVASI</p>
                  <p style={{ fontSize: 14 }}>{feedback.observasi}</p>
                </div>
                <div className="feedback-section feedback-tantangan">
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--gold)', marginBottom: 6 }}>⚡ TANTANGAN 24 JAM</p>
                  <p style={{ fontSize: 14 }}>{feedback.tantangan}</p>
                </div>
              </div>
              <div style={{ marginTop: 16 }}>
                <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 10 }}>Bagaimana feedback ini untukmu?</p>
                <div style={{ display: 'flex', gap: 10 }}>
                  {[{ r: 'up', label: '👍 Sangat Membantu' }, { r: 'down', label: '👎 Kurang Relevan' }].map(({ r, label }) => (
                    <button key={r} className={`rating-btn ${savedEntry.feedbackRating === r ? `selected-${r}` : ''}`}
                      onClick={() => { updateJournalRating(savedEntry.entryId, r); setSavedEntry(p => ({ ...p, feedbackRating: r })); }}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Today's entries */}
          {todayJournals?.length > 0 && !feedback && (
            <div style={{ marginTop: 24 }}>
              <p className="section-title" style={{ marginBottom: 12 }}>📝 Entri Hari Ini ({todayJournals.length})</p>
              <div className="stack-sm">
                {todayJournals.map(e => (
                  <div key={e.entryId} className="card" style={{ fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span className={`badge ${e.type === 'manifestasi' ? 'badge-emerald' : 'badge-purple'}`}>{e.type === 'manifestasi' ? '🌟 Manifestasi' : '🔍 Koreksi'}</span>
                      {e.feedbackRating && <span>{e.feedbackRating === 'up' ? '👍' : '👎'}</span>}
                    </div>
                    <p style={{ color: 'var(--text2)', fontSize: 13 }}>{truncate(e.content, 120)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="fade-in">
          <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
            {[['7', '7 Hari'], ['30', '30 Hari'], ['all', 'Semua']].map(([v, l]) => (
              <button key={v} className={`btn btn-sm ${historyFilter === v ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setHistoryFilter(v)}>{l}</button>
            ))}
          </div>
          {historyEntries.length === 0 ? (
            <div className="card text-center" style={{ padding: 40 }}>
              <p style={{ fontSize: 40, marginBottom: 12 }}>📭</p>
              <p>Belum ada jurnal dalam periode ini.</p>
            </div>
          ) : (
            <div className="stack">
              {historyEntries.map(e => (
                <div key={e.entryId} className="card" style={{ cursor: 'pointer' }} onClick={() => setExpandedEntry(expandedEntry?.entryId === e.entryId ? null : e)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <span className={`badge ${e.type === 'manifestasi' ? 'badge-emerald' : 'badge-purple'}`} style={{ marginBottom: 4, display: 'inline-flex' }}>
                        {e.type === 'manifestasi' ? '🌟' : '🔍'} {e.type}
                      </span>
                      <p style={{ fontSize: 12, color: 'var(--text3)' }}>{formatDateDisplay(e.date)}</p>
                    </div>
                    {e.feedbackRating && <span style={{ fontSize: 18 }}>{e.feedbackRating === 'up' ? '👍' : '👎'}</span>}
                  </div>
                  <p style={{ fontSize: 14, color: 'var(--text2)' }}>{truncate(e.content, expandedEntry?.entryId === e.entryId ? 9999 : 100)}</p>
                  {expandedEntry?.entryId === e.entryId && e.aiFeedback && (
                    <div className="stack" style={{ marginTop: 16 }}>
                      <div className="feedback-section feedback-apresiasi"><p style={{ fontSize: 11, color: 'var(--emerald)', fontWeight: 700, marginBottom: 4 }}>💚 APRESIASI</p><p style={{ fontSize: 13 }}>{e.aiFeedback.apresiasi}</p></div>
                      <div className="feedback-section feedback-observasi"><p style={{ fontSize: 11, color: 'var(--purple)', fontWeight: 700, marginBottom: 4 }}>🔮 OBSERVASI</p><p style={{ fontSize: 13 }}>{e.aiFeedback.observasi}</p></div>
                      <div className="feedback-section feedback-tantangan"><p style={{ fontSize: 11, color: 'var(--gold)', fontWeight: 700, marginBottom: 4 }}>⚡ TANTANGAN</p><p style={{ fontSize: 13 }}>{e.aiFeedback.tantangan}</p></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
