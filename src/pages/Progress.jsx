import React, { useMemo } from 'react';
import { storage } from '../utils/storage';
import { getLastNDays, formatDate, getActivityLevel, calculateWadahScore } from '../utils/helpers';
import { useApp } from '../context/AppContext';

export default function Progress() {
  const { affirmations } = useApp();
  const today = formatDate();

  const last30 = useMemo(() => getLastNDays(30), []);
  const last14 = useMemo(() => getLastNDays(14), []);

  // Build activity map for heatmap
  const activityMap = useMemo(() => {
    const map = {};
    last30.forEach(date => {
      const journals = storage.getJournals(date);
      const cl = storage.getChecklist(date);
      const pilarAktif = cl.pilarAktif || [];
      const afirmasiCount = Object.values(cl.afirmasiDisebut || {}).filter(Boolean).length;
      const kebiasaanCount = Object.values(cl.kebiasaanDilakukan || {}).filter(Boolean).length;
      const hasPositiveRating = journals.some(j => j.feedbackRating === 'up');
      const score = calculateWadahScore({ pilarAktif, journals: journals.length, afirmasi: afirmasiCount, kebiasaan: kebiasaanCount, ratingPositif: hasPositiveRating });
      map[date] = { score, journals: journals.length, level: getActivityLevel(score) };
    });
    return map;
  }, []);

  // Streak calc
  const streak = useMemo(() => {
    let s = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const date = formatDate(d);
      const journals = storage.getJournals(date);
      const cl = storage.getChecklist(date);
      const active = journals.length > 0 || Object.values(cl.kebiasaanDilakukan || {}).filter(Boolean).length >= 3;
      if (active) s++;
      else if (i > 0) break;
    }
    return s;
  }, []);

  // Stats
  const totalActiveDays = last30.filter(d => activityMap[d]?.score > 0).length;
  const totalJournals = last30.reduce((sum, d) => sum + (activityMap[d]?.journals || 0), 0);
  const totalAfirmasi = useMemo(() => affirmations.reduce((sum, a) => sum + (a.lifetimeCount || 0), 0), [affirmations]);
  const avgScore7 = useMemo(() => {
    const days = getLastNDays(7);
    const scores = days.map(d => activityMap[d]?.score || 0);
    return Math.round(scores.reduce((a, b) => a + b, 0) / 7);
  }, [activityMap]);

  // Wadah trend data
  const trendData = last14.map(d => activityMap[d]?.score || 0);
  const maxScore = Math.max(...trendData, 1);

  // Week labels for heatmap
  const weekDays = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  // Fill heatmap to start on Sunday
  const firstDate = new Date(last30[0] + 'T00:00:00');
  const startPad = firstDate.getDay(); // 0=Sun
  const heatmapCells = [...Array(startPad).fill(null), ...last30];

  return (
    <div className="page">
      <h2 style={{ marginBottom: 4 }}>Progres & Visualisasi</h2>
      <p style={{ marginBottom: 24 }}>Perjalananmu dalam angka dan warna.</p>

      {/* Streak */}
      <div className="streak-badge" style={{ marginBottom: 20, width: '100%', justifyContent: 'center' }}>
        <span style={{ fontSize: 24 }}>🔥</span>
        <div>
          <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--gold)' }}>{streak}</span>
          <span style={{ color: 'var(--text2)', marginLeft: 6 }}>hari streak berturut-turut</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 24 }}>
        {[
          { label: 'Hari Aktif (30 hari)', value: totalActiveDays, unit: 'hari', icon: '📅', color: 'var(--emerald)' },
          { label: 'Total Jurnal', value: totalJournals, unit: 'entri', icon: '📓', color: 'var(--purple)' },
          { label: 'Total Afirmasi', value: totalAfirmasi, unit: 'kali', icon: '📿', color: 'var(--blue)' },
          { label: 'Avg Wadah (7 hari)', value: avgScore7, unit: '/100', icon: '💎', color: 'var(--gold)' },
        ].map(s => (
          <div key={s.label} className="card">
            <div style={{ fontSize: 20, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}<span style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 400 }}> {s.unit}</span></div>
            <p style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Heatmap */}
      <div className="card" style={{ marginBottom: 20 }}>
        <p className="section-title" style={{ marginBottom: 12 }}>📅 AKTIVITAS 30 HARI TERAKHIR</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5, marginBottom: 8 }}>
          {weekDays.map(d => <div key={d} style={{ textAlign: 'center', fontSize: 10, color: 'var(--text3)', fontWeight: 600 }}>{d}</div>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5 }}>
          {heatmapCells.map((date, i) => (
            <div key={i} title={date ? `${date}: ${activityMap[date]?.score || 0} poin` : ''}
              className={`heatmap-cell heatmap-${date ? (activityMap[date]?.level || 0) : 0}`}
              style={{ opacity: date ? 1 : 0, minHeight: 28 }}
            />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 12, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: 'var(--text3)' }}>Kurang</span>
          {[0,1,2,3,4].map(l => <div key={l} className={`heatmap-${l}`} style={{ width: 14, height: 14, borderRadius: 3 }} />)}
          <span style={{ fontSize: 11, color: 'var(--text3)' }}>Banyak</span>
        </div>
      </div>

      {/* Wadah Rezeki Trend */}
      <div className="card">
        <p className="section-title" style={{ marginBottom: 16 }}>💎 TREN WADAH REZEKI (14 HARI)</p>
        <div style={{ position: 'relative', height: 120 }}>
          {/* Y axis labels */}
          {[100, 50, 0].map(v => (
            <div key={v} style={{ position: 'absolute', right: '100%', fontSize: 9, color: 'var(--text3)', paddingRight: 4, top: `${((100 - v) / 100) * 100}%`, transform: 'translateY(-50%)' }}>{v}</div>
          ))}
          {/* Grid lines */}
          {[0, 50, 100].map(v => (
            <div key={v} style={{ position: 'absolute', left: 0, right: 0, height: 1, background: 'var(--bg3)', top: `${((100 - v) / 100) * 100}%` }} />
          ))}
          {/* Bars */}
          <div style={{ display: 'flex', gap: 4, height: '100%', alignItems: 'flex-end' }}>
            {trendData.map((score, i) => {
              const date = last14[i];
              const isToday = date === today;
              return (
                <div key={i} title={`${date}: ${score} poin`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{
                    width: '100%', borderRadius: '3px 3px 0 0',
                    height: `${(score / 100) * 100}%`,
                    background: isToday ? 'linear-gradient(to top, var(--emerald), var(--gold))' : 'linear-gradient(to top, var(--emerald)88, var(--emerald)44)',
                    minHeight: score > 0 ? 3 : 0,
                    transition: 'height 0.5s ease'
                  }} />
                </div>
              );
            })}
          </div>
        </div>
        {/* X axis dates */}
        <div style={{ display: 'flex', marginTop: 6 }}>
          {last14.map((d, i) => (
            <div key={d} style={{ flex: 1, textAlign: 'center', fontSize: 9, color: d === today ? 'var(--emerald)' : 'var(--text3)' }}>
              {i === 0 || i === 6 || i === 13 || d === today ? new Date(d + 'T00:00:00').getDate() : ''}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <span style={{ fontSize: 10, color: 'var(--text3)' }}>14 hari lalu</span>
          <span style={{ fontSize: 10, color: 'var(--emerald)' }}>Hari ini</span>
        </div>
      </div>

      {/* Legend Wadah */}
      <div className="card" style={{ marginTop: 16 }}>
        <p className="section-title" style={{ marginBottom: 12 }}>📐 FORMULA WADAH REZEKI</p>
        <div className="stack-sm">
          {[
            ['⛩️ Pilar aktif (×10)', 'maks 50'],
            ['📓 Jurnal diisi (×20)', 'maks 20'],
            ['📿 Afirmasi ≥5 (×15)', 'maks 15'],
            ['✅ Kebiasaan ≥5 (×15)', 'maks 15'],
            ['👍 Rating positif (×10)', 'maks 10'],
          ].map(([label, max]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span>{label}</span>
              <span className="badge badge-emerald">{max}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
