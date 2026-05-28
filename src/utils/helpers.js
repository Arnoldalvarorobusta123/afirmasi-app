// Date & time helpers
export const formatDate = (date = new Date()) => {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
};

export const formatDateDisplay = (dateStr) => {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Selamat Pagi';
  if (hour >= 12 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
};

export const getDayCount = (createdAt) => {
  if (!createdAt) return 1;
  const start = new Date(createdAt);
  const now = new Date();
  start.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.max(1, Math.floor((now - start) / (1000 * 60 * 60 * 24)) + 1);
};

export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Get last N days as YYYY-MM-DD strings
export const getLastNDays = (n) => {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(formatDate(d));
  }
  return days;
};

// Calculate streak from checklist history
export const calculateStreak = (checklistHistory) => {
  const today = formatDate();
  let streak = 0;
  let current = new Date();

  while (true) {
    const dateStr = formatDate(current);
    const cl = checklistHistory[dateStr];
    const isActive = cl && (
      (cl.journals && cl.journals > 0) ||
      (Object.values(cl.kebiasaanDilakukan || {}).filter(Boolean).length >= 3)
    );

    if (!isActive && dateStr !== today) break;
    if (!isActive && dateStr === today) {
      current.setDate(current.getDate() - 1);
      continue;
    }

    streak++;
    current.setDate(current.getDate() - 1);

    if (streak > 365) break; // safety
  }

  return streak;
};

// Calculate Wadah Rezeki score for a day
export const calculateWadahScore = ({ pilarAktif = [], journals = 0, afirmasi = 0, kebiasaan = 0, ratingPositif = false }) => {
  const pilarScore = pilarAktif.filter(Boolean).length * 10;    // max 50
  const jurnalScore = journals > 0 ? 20 : 0;                    // max 20
  const afirmasiScore = afirmasi >= 5 ? 15 : 0;                 // max 15
  const kebiasaanScore = kebiasaan >= 5 ? 15 : 0;               // max 15
  const ratingScore = ratingPositif ? 10 : 0;                   // max 10
  // max total = 110 but capped at 100
  return Math.min(100, pilarScore + jurnalScore + afirmasiScore + kebiasaanScore + ratingScore);
};

export const getActivityLevel = (score) => {
  if (score === 0) return 0;
  if (score < 30) return 1;
  if (score < 60) return 2;
  if (score < 80) return 3;
  return 4;
};

export const truncate = (str, maxLen = 100) => {
  if (!str) return '';
  return str.length > maxLen ? str.slice(0, maxLen) + '...' : str;
};
