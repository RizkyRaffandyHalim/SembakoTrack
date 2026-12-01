const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const STATUS_PRIORITY = {
  Kadaluwarsa: 4,
  Mendekati: 3,
  Aman: 2,
  'Tanpa Tanggal': 1,
};

export function toStartOfDay(dateValue) {
  const d = new Date(dateValue);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function formatDateShortId(value) {
  if (!value) return 'Tidak tertera';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return 'Tidak tertera';
  const day = d.getDate();
  const month = MONTH_SHORT_ID[d.getMonth()] || '';
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatTimeId(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}.${mm}`;
}

export function evaluateBatchExpiry(expiryDateValue, nearExpiryDays = 30) {
  if (!expiryDateValue) {
    return {
      status: 'Tanpa Tanggal',
      diffDays: null,
      remainingText: 'Tanpa tanggal',
      progressPercent: 100,
      formattedExpiry: 'Tidak tertera',
    };
  }

  const today = toStartOfDay(new Date());
  const exp = toStartOfDay(expiryDateValue);
  const diffDays = Math.round((exp - today) / (1000 * 60 * 60 * 24));

  let status = 'Aman';
  let remainingText = `${diffDays} hari lagi`;
  let progressPercent = 85;

  if (diffDays < 0) {
    status = 'Kadaluwarsa';
    remainingText = `Lewat ${Math.abs(diffDays)} hari`;
    progressPercent = 100;
  } else if (diffDays <= nearExpiryDays) {
    status = 'Mendekati';
    remainingText = diffDays === 0 ? 'Hari ini' : `${diffDays} hari lagi`;
    progressPercent = Math.max(15, Math.min(95, Math.round((1 - diffDays / Math.max(1, nearExpiryDays)) * 100)));
  } else {
    status = 'Aman';
    remainingText = `${diffDays} hari lagi`;
    progressPercent = Math.max(10, Math.min(80, Math.round((diffDays / 180) * 100)));
  }

  return {
    status,
    diffDays,
    remainingText,
    progressPercent,
    formattedExpiry: formatDateShortId(expiryDateValue),
  };
}

export function pickHighestUrgencyStatus(statuses = []) {
  if (!statuses.length) return 'Tanpa Tanggal';
  return statuses.reduce((best, current) => {
    const bestScore = STATUS_PRIORITY[best] || 0;
    const currentScore = STATUS_PRIORITY[current] || 0;
    return currentScore > bestScore ? current : best;
  }, 'Tanpa Tanggal');
}

export function generateProductCode(idNumber) {
  return `BRG-${String(idNumber).padStart(3, '0')}`;
}
