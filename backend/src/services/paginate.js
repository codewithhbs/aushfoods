export const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const search = (value) =>
  typeof value === 'string' && value.trim() ? new RegExp(escapeRx(value.trim().slice(0, 80)), 'i') : null;

export function paging(q, size = 20) {
  const page = Math.max(1, Math.floor(Number(q.page)) || 1);
  const limit = Math.min(100, Math.max(1, Math.floor(Number(q.limit)) || size));
  return { page, limit, skip: (page - 1) * limit };
}

export async function paginate(model, filter, q, sort, populate = []) {
  const { page, limit, skip } = paging(q);
  let query = model.find(filter).sort(sort).skip(skip).limit(limit);
  for (const p of populate) query = query.populate(p);
  const [rows, total] = await Promise.all([query.lean(), model.countDocuments(filter)]);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}
