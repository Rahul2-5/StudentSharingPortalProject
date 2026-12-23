export const formatFileSize = (bytes) => {
  if (!bytes) return 'Unknown size';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/** Hands a file to the browser's own download. */
export const saveFile = (blob, fileName) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName || 'material');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

/** The backend category that fits a file's MIME type. */
export const categoryForType = (type = '') => {
  if (type.includes('pdf')) return 'PDF';
  if (type.startsWith('image/')) return 'IMAGE';
  if (type.includes('powerpoint') || type.includes('presentation')) return 'PPT';
  return 'OTHER';
};

/** A file's kind in plain words, instead of its MIME type. */
export const describeFile = ({ category, fileName = '' }) => {
  if (category === 'PDF') return 'PDF document';
  if (category === 'IMAGE') return 'Image';
  if (category === 'PPT') return 'Slides';
  const extension = fileName?.includes('.') ? fileName.split('.').pop().toUpperCase() : '';
  return extension && extension.length <= 5 ? `${extension} file` : 'File';
};

// Words that cameras, scanners and screenshots put in a file's name. They say nothing about the content.
const NOISE = /\b(?:(?:img|image|photo|pic|picture|scan|scanned|cam ?scanner|screen ?shot|dsc|pxl|whatsapp|document|doc|untitled|new|copy|final|wa)\d*|at|am|pm|of)\b|[\d\s.:,()]+/gi;

/** A title to start from: “os_unit-1_notes.pdf” becomes “Os unit 1 notes”. Empty if the name says nothing. */
export const titleFromFile = (fileName) => {
  const words = fileName.replace(/\.[^.]+$/, '').replace(/[_\-+]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (words.length < 3 || !words.replace(NOISE, '')) return '';
  return words[0].toUpperCase() + words.slice(1);
};
