import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { getDailyQuote } from '../data/quotes';
import { getGreeting, getDayCount, calculateWadahScore, formatDate } from '../utils/helpers';
import { storage } from '../utils/storage';
import { PILLARS } from '../data/pillars';

export default function Dashboard() {
  const { profile, setCurrentPage, todayChecklist, todayJournals, habits } = useApp();
  const today = formatDate();
  const greeting = getGreeting();
  const dayCount = getDayCount(profile?.createdAt);
  const quote = useMemo(() => getDailyQuote(), []);

  const cl = todayChecklist || { pilarAktif: [false,false,false,false,false], kebiasaanDilakukan: {}, afirmasiDisebut: {} };
  const activePillars = cl.pilarAktif?.filter(Boolean).length || 0;
  const afirmasiCount = Object.values(cl.afirmasiDisebut || {}).filter(Boolean).length;
  const kebiasaanCount = Object.values(cl.kebiasaanDilakukan || {}).filter(Boolean).length;
  const hasPositiveRating = todayJournals?.some(j => j.feedbackRating === 'up');

  const wadahScore = calculateWadahScore({
    pilarAktif: cl.pilarAktif || [],
    journals: todayJournals?.length || 0,
    afirmasi: afirmasiCount,
    kebiasaan: kebiasaanCount,
    ratingPositif: hasPositiveRating
  });

  // Streak calculation
  const streak = useMemo(() => {
    let s = 0;
    const cur = new Date();
    for (let i = 0; i < 365; i++) {
      const d = formatDate(new Date(cur.getTime() - i * 86400000));
      const journals = storage.getJournals(d);
      const chk = storage.getChecklist(d);
      const active = journals.length > 0 || Object.values(chk.kebiasaanDilakukan || {}).filter(Boolean).length >= 3;
      if (active) s++;
      else if (i > 0) break;
    }
    return s;
  }, []);

  const questions = storage.getQuestions();
  const hasQuestions = questions.whoAreYou?.length > 0;

  return (
    <div className="page">
      {/* Header */}
      <div className="fade-in" style={{ marginBottom: 24 }}>
        <p style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 4 }}>{greeting} 👋</p>
        <h1 style={{ fontSize: 26, marginBottom: 4 }}>
          <span className="gradient-text">{profile?.name}</span>
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>Ini hari ke-<strong style={{ color: 'var(--gold)' }}>{dayCount}</strong> perjalananmu 🌟</p>
      </div>

      {/* Quote of the day */}
      <div className="card fade-in" style={{ marginBottom: 16, background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(16,185,129,0.08))', borderColor: 'rgba(139,92,246,0.2)' }}>
        <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 8, fontWeight: 600 }}>✨ QUOTE HARI INI</p>
        <p style={{ fontSize: 15, fontStyle: 'italic', color: 'var(--text)', lineHeight: 1.7, marginBottom: 8 }}>"{quote.text}"</p>
        <p style={{ fontSize: 12, color: 'var(--text3)' }}>— {quote.author}</p>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div className="card">
          <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, marginBottom: 8 }}>🔥 STREAK</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--gold)' }}>{streak}</div>
          <div style={{ fontSize: 12, color: 'var(--text2)' }}>hari berturut-turut</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, marginBottom: 8 }}>💎 WADAH REZEKI</div>
          <div style={{ fontSize: 28, fontWeight: 800 }}><span className="gradient-text">{wadahScore}</span><span style={{ fontSize: 14, color: 'var(--text2)' }}>/100</span></div>
          <div className="meter-bar" style={{ marginTop: 8 }}>
            <div className="meter-fill" style={{ width: `${wadahScore}%` }} />
          </div>
        </div>
      </div>

      {/* 5 Pilar status */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-header">
          <span className="section-title">⛩️ 5 Pilar Hari Ini</span>
          <span className="badge badge-emerald">{activePillars}/5 Aktif</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {PILLARS.map((p, i) => (
            <div key={p.id} title={p.name} style={{
              flex: 1, height: 8, borderRadius: 4,
              background: cl.pilarAktif?.[i] ? p.color : 'var(--bg3)',
              transition: 'background 0.3s'
            }} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
          {PILLARS.map((p, i) => (
            <span key={p.id} style={{ fontSize: 11, color: cl.pilarAktif?.[i] ? p.color : 'var(--text3)', fontWeight: 500 }}>
              {p.icon} {p.name}
            </span>
          ))}
        </div>
      </div>

      {/* 3 Crucial Questions reminder */}
      {!hasQuestions && (
        <div className="card" style={{ marginBottom: 16, borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.05)', cursor: 'pointer' }} onClick={() => setCurrentPage('questions')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 32 }}>❓</div>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--gold)', fontSize: 14 }}>Belum isi 3 Pertanyaan Krusial</p>
              <p style={{ fontSize: 12, color: 'var(--text2)' }}>Tap untuk mengisi fondasi identitas barumu</p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="section-header">
        <span className="section-title">⚡ Aksi Cepat</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
        {[
          { icon: '📓', label: 'Jurnal Hari Ini', sub: `${todayJournals?.length || 0} entri`, page: 'journal', color: 'var(--purple)' },
          { icon: '📿', label: 'Afirmasi', sub: `${afirmasiCount} diucapkan`, page: 'affirmations', color: 'var(--emerald)' },
          { icon: '⛩️', label: '5 Pilar', sub: `${activePillars} aktif`, page: 'pillars', color: 'var(--gold)' },
          { icon: '🤖', label: 'AI Coach', sub: 'Cerita ke AI', page: 'coach', color: 'var(--blue)' },
        ].map(item => (
          <button key={item.page} className="card" style={{ cursor: 'pointer', border: 'none', textAlign: 'left', transition: 'all 0.2s', background: 'var(--card)' }}
            onClick={() => setCurrentPage(item.page)}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'none'}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>{item.icon}</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{item.label}</div>
            <div style={{ fontSize: 12, color: item.color }}>{item.sub}</div>
          </button>
        ))}
      </div>

      {/* Komitmen */}
      {profile?.komitmen && (
        <div className="card" style={{ background: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.2)' }}>
          <p style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, marginBottom: 6 }}>💚 KOMITMENKU</p>
          <p style={{ fontSize: 14, fontStyle: 'italic', color: 'var(--text2)' }}>"{profile.komitmen}"</p>
        </div>
      )}
    </div>
  );
}
