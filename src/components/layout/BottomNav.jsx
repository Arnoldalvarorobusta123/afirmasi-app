import React from 'react';

const NAV_ITEMS = [
  { id: 'dashboard', icon: '🏠', label: 'Beranda' },
  { id: 'journal', icon: '📓', label: 'Jurnal' },
  { id: 'affirmations', icon: '📿', label: 'Afirmasi' },
  { id: 'pillars', icon: '⛩️', label: '5 Pilar' },
  { id: 'progress', icon: '📊', label: 'Progres' },
];

export default function BottomNav({ currentPage, onNav }) {
  return (
    <nav className="bottom-nav">
      {NAV_ITEMS.map(item => (
        <button
          key={item.id}
          className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
          onClick={() => onNav(item.id)}
        >
          <span>{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
