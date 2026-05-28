import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function Affirmations() {
  const { affirmations, habits, todayChecklist, updateAfirmasiChecked, updateKebiasaan, addCustomAffirmation, addCustomHabit } = useApp();
  const [tab, setTab] = useState('afirmasi');
  const [newAff, setNewAff] = useState('');
  const [newHabit, setNewHabit] = useState('');
  const [showAddAff, setShowAddAff] = useState(false);
  const [showAddHabit, setShowAddHabit] = useState(false);

  const cl = todayChecklist || { afirmasiDisebut: {}, kebiasaanDilakukan: {} };
  const afirmasiChecked = cl.afirmasiDisebut || {};
  const kebiasaanChecked = cl.kebiasaanDilakukan || {};

  const afirmasiCount = Object.values(afirmasiChecked).filter(Boolean).length;
  const kebiasaanCount = Object.values(kebiasaanChecked).filter(Boolean).length;

  return (
    <div className="page">
      <h2 style={{ marginBottom: 4 }}>Afirmasi & Kebiasaan</h2>
      <p style={{ marginBottom: 20 }}>Ucapkan dan lakukan setiap hari.</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button className={`btn btn-sm ${tab === 'afirmasi' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('afirmasi')}>
          📿 Afirmasi ({afirmasiCount}/{affirmations.length})
        </button>
        <button className={`btn btn-sm ${tab === 'kebiasaan' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('kebiasaan')}>
          ✅ Kebiasaan ({kebiasaanCount}/{habits.length})
        </button>
      </div>

      {tab === 'afirmasi' && (
        <div className="fade-in">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--emerald)' }}>{afirmasiCount}<span style={{ fontSize: 16, color: 'var(--text2)', fontWeight: 400 }}>/{affirmations.length}</span></div>
              <p style={{ fontSize: 12, color: 'var(--text2)' }}>Afirmasi diucapkan hari ini</p>
            </div>
            {afirmasiCount >= 5 && <span className="badge badge-emerald">🎯 Target Tercapai!</span>}
          </div>
          <div className="meter-bar" style={{ marginBottom: 20 }}>
            <div className="meter-fill" style={{ width: `${Math.min(100, (afirmasiCount / affirmations.length) * 100)}%` }} />
          </div>
          <div className="stack-sm">
            {affirmations.map(aff => {
              const checked = !!afirmasiChecked[aff.id];
              return (
                <div key={aff.id} className={`checklist-item ${checked ? 'checked' : ''}`} onClick={() => updateAfirmasiChecked(aff.id, !checked)}>
                  <div className="check-circle">
                    {checked && <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7L5.5 10.5L12 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 14, color: checked ? 'var(--emerald)' : 'var(--text)', fontWeight: checked ? 500 : 400, transition: 'color 0.2s' }}>{aff.text}</p>
                    <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                      <span className="tag">{aff.category}</span>
                      {aff.lifetimeCount > 0 && <span style={{ fontSize: 11, color: 'var(--text3)' }}>🔄 {aff.lifetimeCount}x total</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <button className="btn btn-secondary btn-full" style={{ marginTop: 16 }} onClick={() => setShowAddAff(true)}>
            + Tambah Afirmasi Kustom
          </button>

          {showAddAff && (
            <div className="card" style={{ marginTop: 16, borderColor: 'rgba(16,185,129,0.3)' }}>
              <label>Afirmasi Baru</label>
              <textarea className="textarea" style={{ minHeight: 80, marginBottom: 12 }} placeholder="Tuliskan afirmasi positifmu…" value={newAff} onChange={e => setNewAff(e.target.value)} />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowAddAff(false)}>Batal</button>
                <button className="btn btn-primary btn-sm" disabled={!newAff.trim()} onClick={() => { addCustomAffirmation(newAff.trim(), 'Kustom'); setNewAff(''); setShowAddAff(false); }}>Simpan</button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'kebiasaan' && (
        <div className="fade-in">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--gold)' }}>{kebiasaanCount}<span style={{ fontSize: 16, color: 'var(--text2)', fontWeight: 400 }}>/{habits.length}</span></div>
              <p style={{ fontSize: 12, color: 'var(--text2)' }}>Kebiasaan dilakukan hari ini</p>
            </div>
            {kebiasaanCount >= 5 && <span className="badge badge-gold">🎯 Target Tercapai!</span>}
          </div>
          <div className="meter-bar" style={{ marginBottom: 20 }}>
            <div className="meter-fill" style={{ width: `${Math.min(100, (kebiasaanCount / habits.length) * 100)}%`, background: 'linear-gradient(90deg, var(--gold), var(--emerald))' }} />
          </div>
          <div className="stack-sm">
            {habits.map(habit => {
              const checked = !!kebiasaanChecked[habit.id];
              return (
                <div key={habit.id} className={`checklist-item ${checked ? 'checked' : ''}`} onClick={() => updateKebiasaan(habit.id, !checked)}>
                  <div className="check-circle">
                    {checked && <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7L5.5 10.5L12 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </div>
                  <span style={{ fontSize: 20 }}>{habit.icon}</span>
                  <p style={{ fontSize: 14, color: checked ? 'var(--emerald)' : 'var(--text)', transition: 'color 0.2s', flex: 1 }}>{habit.text}</p>
                </div>
              );
            })}
          </div>
          <button className="btn btn-secondary btn-full" style={{ marginTop: 16 }} onClick={() => setShowAddHabit(true)}>
            + Tambah Kebiasaan Kustom
          </button>
          {showAddHabit && (
            <div className="card" style={{ marginTop: 16 }}>
              <label>Kebiasaan Baru</label>
              <input className="input" style={{ marginBottom: 12 }} placeholder="Misal: Minum 8 gelas air…" value={newHabit} onChange={e => setNewHabit(e.target.value)} />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowAddHabit(false)}>Batal</button>
                <button className="btn btn-primary btn-sm" disabled={!newHabit.trim()} onClick={() => { addCustomHabit(newHabit.trim()); setNewHabit(''); setShowAddHabit(false); }}>Simpan</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
