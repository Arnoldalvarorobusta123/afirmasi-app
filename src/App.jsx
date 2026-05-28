import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Journal from './pages/Journal';
import Affirmations from './pages/Affirmations';
import Pillars from './pages/Pillars';
import AICoach from './pages/AICoach';
import Progress from './pages/Progress';
import CrucialQuestions from './pages/CrucialQuestions';
import BottomNav from './components/layout/BottomNav';

const NAV_PAGES = ['dashboard', 'journal', 'affirmations', 'pillars', 'progress'];

function AppInner() {
  const { currentPage, setCurrentPage, isLoading } = useApp();

  if (isLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  const renderPage = () => {
    switch (currentPage) {
      case 'onboarding': return <Onboarding />;
      case 'dashboard': return <Dashboard />;
      case 'journal': return <Journal />;
      case 'affirmations': return <Affirmations />;
      case 'pillars': return <Pillars />;
      case 'coach': return <AICoach />;
      case 'progress': return <Progress />;
      case 'questions': return <CrucialQuestions />;
      default: return <Dashboard />;
    }
  };

  const showNav = NAV_PAGES.includes(currentPage);

  return (
    <div className="app-container onboarding-bg">
      {renderPage()}
      {showNav && <BottomNav currentPage={currentPage} onNav={setCurrentPage} />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
