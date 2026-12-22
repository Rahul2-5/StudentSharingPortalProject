/**
 * File types in a fixed order, with their chart colours. The colours were checked for colour-blind
 * readers and for contrast on the light and the dark surface, so change them as a set.
 */
export const FILE_TYPES = [
  { key: 'PDF', label: 'PDF', color: 'bg-rose-600' },
  { key: 'IMAGE', label: 'Image', color: 'bg-sky-600 dark:bg-sky-500' },
  { key: 'PPT', label: 'PPT', color: 'bg-amber-600' },
  { key: 'OTHER', label: 'Other', color: 'bg-brand-600 dark:bg-brand-500' },
];

const MIN_MONTHS = 6;
const MAX_MONTHS = 12;

const typeOf = (upload) => (FILE_TYPES.some((type) => type.key === upload.category) ? upload.category : 'OTHER');

export const countByType = (uploads) => {
  const counts = Object.fromEntries(FILE_TYPES.map((type) => [type.key, 0]));
  uploads.forEach((upload) => { counts[typeOf(upload)] += 1; });
  return counts;
};

const monthNumber = (date) => date.getFullYear() * 12 + date.getMonth();

const uploadDates = (uploads) => uploads
  .map((upload) => ({ upload, date: new Date(upload.uploadedAt) }))
  .filter(({ date }) => !Number.isNaN(date.getTime()));

/** True when some uploads are too old for the monthly chart. */
export const hasOlderUploads = (uploads, now = new Date()) => uploadDates(uploads)
  .some(({ date }) => monthNumber(date) <= monthNumber(now) - MAX_MONTHS);

/** One column per month up to now: at least six months and at most twelve. */
export const uploadsByMonth = (uploads, now = new Date()) => {
  const dated = uploadDates(uploads);
  const current = monthNumber(now);
  const first = Math.min(current, ...dated.map(({ date }) => monthNumber(date)));
  const length = Math.min(MAX_MONTHS, Math.max(MIN_MONTHS, current - first + 1));

  return Array.from({ length }, (_, index) => {
    const month = current - length + 1 + index;
    const start = new Date(Math.floor(month / 12), month % 12, 1);
    const inMonth = dated.filter(({ date }) => monthNumber(date) === month).map(({ upload }) => upload);
    return {
      key: month,
      label: start.toLocaleDateString('en-IN', { month: 'short' }).slice(0, 3),
      year: index === 0 || start.getMonth() === 0 ? String(start.getFullYear()) : '',
      name: start.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      total: inMonth.length,
      counts: countByType(inMonth),
    };
  });
};

/** One column per year, from the first upload to now. */
export const uploadsByYear = (uploads, now = new Date()) => {
  const dated = uploadDates(uploads);
  const current = now.getFullYear();
  const first = Math.min(current, ...dated.map(({ date }) => date.getFullYear()));

  return Array.from({ length: current - first + 1 }, (_, index) => {
    const year = first + index;
    const inYear = dated.filter(({ date }) => date.getFullYear() === year).map(({ upload }) => upload);
    return { key: year, label: String(year), year: '', name: String(year), total: inYear.length, counts: countByType(inYear) };
  });
};

/** The average of every rating received. Uploads nobody has rated do not pull it down. */
export const ratingSummary = (uploads) => {
  const rated = uploads.filter((upload) => Number(upload.ratingCount) > 0);
  const count = rated.reduce((sum, upload) => sum + Number(upload.ratingCount), 0);
  const total = rated.reduce((sum, upload) => sum + Number(upload.averageRating || 0) * Number(upload.ratingCount), 0);
  return { count, average: count ? total / count : null };
};

export const downloadSummary = (uploads) => {
  const total = uploads.reduce((sum, upload) => sum + Number(upload.downloadCount || 0), 0);
  const top = uploads.reduce((best, upload) => (Number(upload.downloadCount || 0) > Number(best?.downloadCount || 0) ? upload : best), null);
  return { total, top };
};
