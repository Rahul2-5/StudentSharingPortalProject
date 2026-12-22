export const formatFileSize = (bytes) => {
  if (!bytes) return 'Unknown size';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/** The backend category that fits a file's MIME type. */
export const categoryForType = (type = '') => {
  if (type.includes('pdf')) return 'PDF';
  if (type.startsWith('image/')) return 'IMAGE';
  if (type.includes('powerpoint') || type.includes('presentation')) return 'PPT';
  return 'OTHER';
};
