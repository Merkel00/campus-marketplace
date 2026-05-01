export function buildListingsSearch({ searchQuery, category }) {
  const values = [];
  const conditions = [];

  if (searchQuery) {
    values.push(`%${searchQuery.trim()}%`);
    conditions.push(`(l.title ILIKE $${values.length} OR l.description ILIKE $${values.length})`);
  }

  if (category) {
    values.push(category.trim());
    conditions.push(`l.category = $${values.length}`);
  }

  return {
    values,
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
  };
}
