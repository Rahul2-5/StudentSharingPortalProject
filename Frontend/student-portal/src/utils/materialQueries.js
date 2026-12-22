const MATERIAL_QUERIES = ['admin-uploads', 'dashboard-materials', 'profile-uploads', 'search-materials', 'related-materials', 'material-detail', 'landing-featured-materials'];

/** Call after an upload is added or changes status, so every page that lists materials catches up. */
export const refreshMaterials = (queryClient) => {
  MATERIAL_QUERIES.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
};
