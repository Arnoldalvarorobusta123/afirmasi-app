import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import { DEFAULT_AFFIRMATIONS } from '../data/affirmations';
import { DEFAULT_HABITS } from '../data/habits';
import { formatDate, generateId, calculateWadahScore } from '../utils/helpers';

const AppContext = createContext(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

export const AppProvider = ({ children }) => {
  const [profile, setProfileState] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('onboarding');
  const [affirmations, setAffirmationsState] = useState([]);
  const [habits, setHabitsState] = useState([]);
  const [todayChecklist, setTodayChecklistState] = useState(null);
  const [todayJournals, setTodayJournalsState] = useState([]);
  const today = formatDate();

  useEffect(() => {
    const savedProfile = storage.getProfile();
    if (savedProfile) {
      setProfileState(savedProfile);
      setCurrentPage('dashboard');
    }

    let affs = storage.getAffirmations();
    if (!affs || affs.length === 0) {
      affs = DEFAULT_AFFIRMATIONS.map(a => ({ ...a }));
      storage.setAffirmations(affs);
    }
    setAffirmationsState(affs);

    let hbs = storage.getHabits();
    if (!hbs || hbs.length === 0) {
      hbs = DEFAULT_HABITS.map(h => ({ ...h }));
      storage.setHabits(hbs);
    }
    setHabitsState(hbs);

    const cl = storage.getChecklist(today);
    setTodayChecklistState(cl);

    const journals = storage.getJournals(today);
    setTodayJournalsState(journals);

    setIsLoading(false);
  }, [today]);

  const saveProfile = useCallback((data) => {
    const newProfile = { ...data, createdAt: data.createdAt || new Date().toISOString(), userId: data.userId || generateId() };
    storage.setProfile(newProfile);
    setProfileState(newProfile);
    setCurrentPage('dashboard');
  }, []);

  const _updateProgressScore = useCallback((date) => {
    const cl = storage.getChecklist(date);
    const journals = storage.getJournals(date);
    const afirmasiCount = Object.values(cl.afirmasiDisebut || {}).filter(Boolean).length;
    const kebiasaanCount = Object.values(cl.kebiasaanDilakukan || {}).filter(Boolean).length;
    const hasPositiveRating = journals.some(j => j.feedbackRating === 'up');
    const score = calculateWadahScore({
      pilarAktif: cl.pilarAktif || [],
      journals: journals.length,
      afirmasi: afirmasiCount,
      kebiasaan: kebiasaanCount,
      ratingPositif: hasPositiveRating
    });
    const scores = storage.getProgressScores();
    scores[date] = score;
    storage.setProgressScores(scores);
  }, []);

  const updatePilar = useCallback((index, value) => {
    const cl = storage.getChecklist(today);
    cl.pilarAktif[index] = value;
    storage.setChecklist(today, cl);
    setTodayChecklistState({ ...cl });
    _updateProgressScore(today);
  }, [today, _updateProgressScore]);

  const updateKebiasaan = useCallback((habitId, value) => {
    const cl = storage.getChecklist(today);
    cl.kebiasaanDilakukan[habitId] = value;
    storage.setChecklist(today, cl);
    setTodayChecklistState({ ...cl });
    _updateProgressScore(today);
  }, [today, _updateProgressScore]);

  const updateAfirmasiChecked = useCallback((afirmasiId, value) => {
    const cl = storage.getChecklist(today);
    cl.afirmasiDisebut[afirmasiId] = value;
    storage.setChecklist(today, cl);
    setTodayChecklistState({ ...cl });

    if (value) {
      const affs = storage.getAffirmations();
      const idx = affs.findIndex(a => a.id === afirmasiId);
      if (idx >= 0) {
        affs[idx].lifetimeCount = (affs[idx].lifetimeCount || 0) + 1;
        storage.setAffirmations(affs);
        setAffirmationsState([...affs]);
      }
    }
    _updateProgressScore(today);
  }, [today, _updateProgressScore]);

  const saveJournal = useCallback((entry) => {
    const journals = storage.getJournals(today);
    const newEntry = { ...entry, entryId: generateId(), createdAt: new Date().toISOString() };
    journals.push(newEntry);
    storage.setJournals(today, journals);
    setTodayJournalsState([...journals]);

    const cl = storage.getChecklist(today);
    cl.journals = (cl.journals || 0) + 1;
    storage.setChecklist(today, cl);
    setTodayChecklistState({ ...cl });
    _updateProgressScore(today);
    return newEntry;
  }, [today, _updateProgressScore]);

  const updateJournalRating = useCallback((entryId, rating) => {
    const journals = storage.getJournals(today);
    const idx = journals.findIndex(j => j.entryId === entryId);
    if (idx >= 0) {
      journals[idx].feedbackRating = rating;
      storage.setJournals(today, journals);
      setTodayJournalsState([...journals]);
      _updateProgressScore(today);
    }
  }, [today, _updateProgressScore]);

  const addCustomAffirmation = useCallback((text, category) => {
    const affs = storage.getAffirmations();
    const newAff = { id: generateId(), text, category, isDefault: false, lifetimeCount: 0 };
    affs.push(newAff);
    storage.setAffirmations(affs);
    setAffirmationsState([...affs]);
  }, []);

  const addCustomHabit = useCallback((text) => {
    const hbs = storage.getHabits();
    const newHabit = { id: generateId(), text, icon: '✨', isDefault: false };
    hbs.push(newHabit);
    storage.setHabits(hbs);
    setHabitsState([...hbs]);
  }, []);

  const getTodayScore = useCallback(() => {
    const scores = storage.getProgressScores();
    return scores[today] || 0;
  }, [today]);

  return (
    <AppContext.Provider value={{
      profile, saveProfile, currentPage, setCurrentPage,
      affirmations, habits, todayChecklist, todayJournals, today,
      updatePilar, updateKebiasaan, updateAfirmasiChecked,
      saveJournal, updateJournalRating,
      addCustomAffirmation, addCustomHabit,
      getTodayScore, isLoading
    }}>
      {children}
    </AppContext.Provider>
  );
};
