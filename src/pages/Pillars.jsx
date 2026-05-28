import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PILLARS, getPillarReflectionQuestion } from '../data/pillars';

export default function Pillars() {
  const { todayChecklist, updatePilar } = useApp();
  const [selectedPillar, setSelectedPillar] = useState(null);
  const cl = todayChecklist || { pilarAktif: [false, false, false, false, false] };
  const pilarAktif = cl.pilarAktif || [false, false, false, false, false];
  const activeCount = pilarAktif.filter(Boolean).length;

  return (
    <div className="page">
      {!selectedPillar ? (
        <div className="fade-in">
          <h2 style={{ marginBottom: 4 }}>5 Pilar Manifestasi</h2>
          <p style={{ marginBottom: 8 }}>Urutannya penting — jalani dari atas ke bawah.</p>

          {/* Progress Ring */}
          <div style={{ textAlign: 'center', margin: '20px 0 24px' }}>
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="var(--bg3)" strokeWidth="8" />
              <circle cx="60" cy="60" r="50" fill="none" stroke="var(--emerald)" strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 50}`}
                strokeDashoffset={`${2 * Math.PI * 50 * (1 - activeCount / 5)}`}
                strokeLinecap="round" transform="rotate(-90 60 60)"
                style={{ transition: 'stroke-dashoffset 0.8s ease' }}
              />
              <text x="60" y="55" textAnchor="middle" fill="white" fontSize="28" fontWeight="800" fontFamily="Inter">{activeCount}</text>
              <text x="60" y="72" textAnchor="middle" fill="#A09DBB" fontSize="12" fontFamily="Inter">dari 5 pilar</text>
            </svg>
          </div>

          <div className="stack">
            {PILLARS.map((p, i) => {
              const active = pilarAktif[i];
              return (
                <div key={p.id} style={{ display: 'flex', gap: 12, alignItems: 'stretch' }}>
                  {/* Order connector */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: active ? p.color : 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0, transition: 'background 0.3s' }}>{p.icon}</div>
                    {i < 4 && <div style={{ width: 2, flex: 1, background: active ? p.color : 'var(--bg3)', minHeight: 16, transition: 'background 0.3s' }} />}
                  </div>
                  <div style={{ flex: 1, paddingBottom: i < 4 ? 12 : 0 }}>
                    <div className="card" style={{ cursor: 'pointer', border: `2px solid ${active ? p.color + '60' : 'var(--card-border)'}`, background: active ? `${p.color}12` : 'var(--card)', transition: 'all 0.25s' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ flex: 1 }} onClick={() => setSelectedPillar(p)}>
                          <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, marginBottom: 2 }}>PILAR {p.order}</div>
                          <h3 style={{ color: active ? p.color : 'var(--text)', marginBottom: 2 }}>{p.name}</h3>
                          <p style={{ fontSize: 13 }}>{p.shortDesc}</p>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); updatePilar(i, !active); }}
                          style={{ marginLeft: 12, padding: '6px 14px', borderRadius: 20, border: `2px solid ${active ? p.color : 'var(--card-border)'}`, background: active ? p.color : 'transparent', color: active ? '#fff' : 'var(--text2)', cursor: 'pointer', fontWeight: 600, fontSize: 12, flexShrink: 0, transition: 'all 0.2s', fontFamily: 'Inter' }}
                        >
                          {active ? '✓ Aktif' : 'Tandai'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="fade-in">
          <button className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }} onClick={() => setSelectedPillar(null)}>← Kembali</button>
          <div className="pillar-card" style={{ background: selectedPillar.gradient, marginBottom: 20 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>{selectedPillar.icon}</div>
            <div style={{ fontSize: 11, opacity: 0.8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Pilar {selectedPillar.order}</div>
            <h2 style={{ color: '#fff', fontSize: 28, marginBottom: 4 }}>{selectedPillar.name}</h2>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>{selectedPillar.shortDesc}</p>
          </div>

          <div className="stack-lg">
            <div className="card">
              <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', marginBottom: 8 }}>📖 MAKNA</p>
              <p style={{ fontSize: 14, lineHeight: 1.8 }}>{selectedPillar.description}</p>
            </div>
            <div className="card" style={{ borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.05)' }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--gold)', marginBottom: 8 }}>💡 SO WHAT?</p>
              <p style={{ fontSize: 14, lineHeight: 1.8 }}>{selectedPillar.soWhat}</p>
            </div>
            <div className="card" style={{ borderColor: `${selectedPillar.color}40` }}>
              <p style={{ color: selectedPillar.color, fontSize: 11, fontWeight: 700, marginBottom: 8 }}>🪞 REFLEKSI HARI INI</p>
              <p style={{ fontSize: 15, fontStyle: 'italic', lineHeight: 1.8, color: 'var(--text)' }}>"{getPillarReflectionQuestion(selectedPillar.id)}"</p>
            </div>
          </div>

          <button
            className="btn btn-full btn-lg"
            style={{ marginTop: 24, background: selectedPillar.gradient, color: '#fff', border: 'none' }}
            onClick={() => {
              const idx = PILLARS.findIndex(p => p.id === selectedPillar.id);
              updatePilar(idx, !pilarAktif[idx]);
              setSelectedPillar(null);
            }}
          >
            {pilarAktif[PILLARS.findIndex(p => p.id === selectedPillar.id)] ? '✓ Sudah Dijalani Hari Ini' : `Tandai ${selectedPillar.name} Sudah Dijalani`}
          </button>
        </div>
      )}
    </div>
  );
}
