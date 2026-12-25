/**
 * Factory ("blind") message. It must never carry buyer name, company, phone or email.
 * It is built only from product and spec fields (never buyer notes), and every
 * value is still scrubbed because specs and unlisted product names are buyer-editable.
 */

// Words too common to identify a company on their own.
const GENERIC = new Set(
  ('the and for of food foods nutrition nutritional ingredients ingredient company co ltd limited llc llp inc pvt private ' +
    'gmbh corp group global international trading traders exports export imports import natural naturals organic ' +
    'organics health healthcare wellness labs lab industries industry products india usa uk spice spices herbal ' +
    'herbs extract extracts powder powders oil oils dairy bakery beverage beverages pure life sciences science').split(' '),
);

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function scrub(value, buyer) {
  let out = String(value || '')
    .replace(/\S+\s*(@|\(at\)|\[at\])\s*\S+/gi, ' ')
    .replace(/\b(https?:\/\/|www\.)\S+/gi, ' ')
    .replace(/\b[a-z0-9-]+\.(com|net|org|io|co|in|uk|de|ae|us)\b\S*/gi, ' ')
    // phone-like runs: 7 or more digits with optional separators
    .replace(/\+?\d(?:[\s().-]*\d){6,}/g, ' ');

  const needles = new Set();
  for (const full of [buyer.name, buyer.company]) {
    const t = (full || '').trim();
    if (t.length >= 2) needles.add(t);
    for (const word of t.split(/[^\p{L}\p{N}]+/u)) {
      if (word.length >= 3 && !GENERIC.has(word.toLowerCase())) needles.add(word);
    }
  }
  for (const n of [...needles].sort((a, b) => b.length - a.length)) {
    out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escape(n)}(?![\\p{L}\\p{N}])`, 'giu'), ' ');
  }
  return out.replace(/\s+/g, ' ').trim();
}

export const unitLabel = (u) => (u === 'mt' ? 'MT' : u);

export function factoryFields(item, buyer) {
  const s = (v) => scrub(v || '', buyer);
  const specs = [
    s(item.form),
    s(item.mesh),
    s(item.purity),
    item.moisture ? `Moisture ${s(item.moisture)}` : '',
    s(item.keySpec),
  ].filter(Boolean);
  const docs = (item.certifications || []).map(s).filter(Boolean);
  const product = s(item.productName) || 'Ingredient (see specs)';
  return {
    product: item.application ? `${product} (${s(item.application)})` : product,
    quantity: `${item.quantity} ${unitLabel(item.unit)}`,
    specs: specs.join(' | ') || 'Standard grade. Please share your specification.',
    docs: docs.join(', ') || 'Latest COA',
    packing: s(item.packaging) || 'Please advise export packing',
  };
}

export function factoryMessage(item, buyer) {
  const f = factoryFields(item, buyer);
  return [
    'Procurement Inquiry - Aushfoods',
    `Product: ${f.product}`,
    `Quantity: ${f.quantity}`,
    `Required Specs: ${f.specs}`,
    `Mandatory Docs: ${f.docs}`,
    `Packing: ${f.packing}`,
    'Please share your best Ex-Factory / FOR Delhi rate per kg, MOQ, and latest COA.',
  ].join('\n');
}
