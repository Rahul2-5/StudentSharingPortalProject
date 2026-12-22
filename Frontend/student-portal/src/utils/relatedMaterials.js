const lower = (value) => value?.trim().toLowerCase() || '';

/**
 * Other materials that share a subject, tag or semester with this one, closest first.
 * A shared subject counts most and a shared semester least.
 */
export const findRelated = (material, materials, limit = 4) => {
  const subject = lower(material.subject);
  const tags = new Set((material.tags || []).map(lower));

  return materials
    .filter((item) => item.id !== material.id)
    .map((item) => {
      const sameSubject = subject && lower(item.subject) === subject ? 6 : 0;
      const sharedTags = (item.tags || []).filter((tag) => tags.has(lower(tag))).length * 2;
      const sameSemester = material.semester && item.semester === material.semester ? 1 : 0;
      return { item, score: sameSubject + sharedTags + sameSemester };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item);
};
