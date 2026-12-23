const MATERIAL_QUERIES = ['admin-uploads', 'dashboard-materials', 'profile-uploads', 'search-materials', 'material-detail', 'landing-featured-materials'];
let changing = 0;

/** Call after an upload is added or changes status, so every page that lists materials catches up. */
export const refreshMaterials = (queryClient) => {
  if (changing > 0) return;
  MATERIAL_QUERIES.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
};

/** Keeps the lists as they are until `work` is done. The bell hears of every single change and would refresh them each time. */
export const holdMaterials = async (work) => {
  changing += 1;
  try {
    await work;
  } finally {
    changing -= 1;
  }
};
