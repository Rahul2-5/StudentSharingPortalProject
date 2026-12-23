/** The values of one field across the materials, the most used first: [{ name, count }]. */
export const mostUsed = (materials, field) => {
  const counts = new Map();
  materials.forEach((material) => {
    const name = material[field]?.trim();
    if (!name) return;
    const key = name.toLowerCase();
    counts.set(key, { name: counts.get(key)?.name || name, count: (counts.get(key)?.count || 0) + 1 });
  });
  return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};
