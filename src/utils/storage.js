// localStorage helpers
const PREFIX = 'monopoli_diri';

export const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(`${PREFIX}:${key}`);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },

  set: (key, value) => {
    try {
      localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  remove: (key) => {
    localStorage.removeItem(`${PREFIX}:${key}`);
  },

  // User profile
  getProfile: () => storage.get('user:profile'),
  setProfile: (data) => storage.set('user:profile', data),

  // Journal entries by date
  getJournals: (date) => storage.get(`journal:${date}`) || [],
  setJournals: (date, entries) => storage.set(`journal:${date}`, entries),
  getAllJournalDates: () => {
    const dates = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(`${PREFIX}:journal:`)) {
        const date = key.replace(`${PREFIX}:journal:`, '');
        if (date.match(/^\d{4}-\d{2}-\d{2}$/)) dates.push(date);
      }
    }
    return dates.sort().reverse();
  },

  // Daily checklist
  getChecklist: (date) => storage.get(`checklist:${date}`) || {
    pilarAktif: [false, false, false, false, false],
    kebiasaanDilakukan: {},
    afirmasiDisebut: {}
  },
  setChecklist: (date, data) => storage.set(`checklist:${date}`, data),

  // Affirmations list
  getAffirmations: () => storage.get('affirmations') || [],
  setAffirmations: (list) => storage.set('affirmations', list),

  // Crucial questions
  getQuestions: () => storage.get('questions') || {
    whoAreYou: [],
    whatDoYouWant: [],
    whatCanYouGive: [],
    aiReflection: null
  },
  setQuestions: (data) => storage.set('questions', data),

  // AI Coach session by date
  getCoachSession: (date) => storage.get(`coach:${date}`) || { messages: [] },
  setCoachSession: (date, data) => storage.set(`coach:${date}`, data),

  // Habits list
  getHabits: () => storage.get('habits') || [],
  setHabits: (list) => storage.set('habits', list),

  // Progress scores cache
  getProgressScores: () => storage.get('progress:scores') || {},
  setProgressScores: (data) => storage.set('progress:scores', data),
};
