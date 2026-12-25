import PDFDocument from 'pdfkit';
import { CounterModel, OrderModel } from '../models/commerce.js';
import { SettingsModel } from '../models/content.js';
import { money } from './orders.js';

export const canInvoice = (o) => !!o.invoiceNo || (o.status !== 'Cancelled' && (o.paymentStatus === 'paid' || o.status !== 'Placed'));

/** Numbers are consecutive per financial year and given out on first download. */
async function number(order) {
  if (order.invoiceNo) return order;
  const d = new Date(Date.now() + 5.5 * 3600_000); // India time
  const start = d.getUTCMonth() >= 3 ? d.getUTCFullYear() : d.getUTCFullYear() - 1;
  const year = `${String(start).slice(2)}${String(start + 1).slice(2)}`;
  const c = await CounterModel.findOneAndUpdate({ _id: `invoice-${year}` }, { $inc: { value: 1 } }, { upsert: true, returnDocument: 'after' }).lean();
  await OrderModel.updateOne({ _id: order._id, invoiceNo: null }, { $set: { invoiceNo: `INV/${year}/${String(c.value).padStart(5, '0')}`, invoiceDate: new Date() } });
  return OrderModel.findById(order._id).lean();
}

// The built-in PDF fonts have no rupee sign.
const rs = (n) => new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0);

export async function sendInvoice(res, found) {
  if (!canInvoice(found)) return res.status(409).json({ error: 'The invoice is available once the order is confirmed or paid' });
  const [order, s] = await Promise.all([number(found), SettingsModel.findOne().lean()]);
  const gst = !!s?.gstin;
  const buyerState = order.state || s?.gstState;
  const sameState = buyerState === s?.gstState;

  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  res.type('application/pdf').set('Content-Disposition', `attachment; filename="${order.invoiceNo.replace(/\//g, '-')}.pdf"`);
  doc.pipe(res);

  const bold = () => doc.font('Helvetica-Bold');
  const normal = () => doc.font('Helvetica');
  bold().fontSize(18).text(gst ? 'TAX INVOICE' : 'INVOICE', { align: 'right' });
  if (order.status === 'Cancelled') doc.fillColor('#b3140f').text('CANCELLED', { align: 'right' }).fillColor('black');
  doc.fontSize(14).text(s?.siteName || 'Aushfoods', 40, 40, { width: 300 });
  normal().fontSize(9);
  for (const line of [s?.address, s?.email, s?.whatsapp, gst ? `GSTIN: ${s.gstin}` : '', gst ? `State: ${s.gstState}` : '']) if (line) doc.text(line, { width: 300 });

  doc.moveDown(2);
  const top = doc.y;
  bold().text('Bill to', 40, top);
  normal();
  for (const line of [order.customer?.name, order.customer?.company, order.address, order.customer?.phone, order.gstin ? `GSTIN: ${order.gstin}` : '']) if (line) doc.text(line, { width: 280 });
  const left = doc.y;
  const date = (v) => new Date(v).toLocaleDateString('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
  doc.text(`Invoice: ${order.invoiceNo}\nDate: ${date(order.invoiceDate)}\nOrder: ${order.number}\nPayment: ${order.paymentMethod} (${order.paymentStatus})${gst ? `\nPlace of supply: ${buyerState}` : ''}`, 340, top, { width: 215 });

  const cols = [
    { t: '#', w: 18 }, { t: 'Item', w: 167 }, { t: 'HSN', w: 50 }, { t: 'Qty', w: 30, r: true }, { t: 'Rate', w: 65, r: true },
    { t: 'Taxable', w: 70, r: true }, { t: 'GST %', w: 40, r: true }, { t: 'Amount', w: 75, r: true },
  ];
  let y = Math.max(left, doc.y) + 20;
  const row = (cells) => {
    const h = Math.max(...cells.map((c, i) => doc.heightOfString(c, { width: cols[i].w - 4 }))) + 8;
    if (y + h > 760) { doc.addPage(); y = 40; }
    let x = 40;
    cells.forEach((c, i) => {
      doc.text(c, x, y + 4, { width: cols[i].w - 4, align: cols[i].r ? 'right' : 'left' });
      x += cols[i].w;
    });
    y += h;
    doc.moveTo(40, y).lineTo(555, y).lineWidth(0.5).strokeColor('#cccccc').stroke();
  };
  bold();
  row(cols.map((c) => c.t));
  normal();
  const ratio = order.subtotal ? (order.subtotal - order.discount) / order.subtotal : 0; // discount spread over lines
  order.items.forEach((i, n) => {
    const taxable = money(i.total * ratio);
    row([String(n + 1), `${i.name} (${i.packLabel})`, i.hsn || '', String(i.qty), rs(i.price), rs(taxable), String(i.taxPercent), rs(taxable * (1 + i.taxPercent / 100))]);
  });

  const cgst = money(order.tax / 2);
  const totals = [
    ['Subtotal', order.subtotal],
    ...(order.discount ? ([['Discount', -order.discount]]) : []),
    ['Taxable value', money(order.subtotal - order.discount)],
    ...((sameState ? [['CGST', cgst], ['SGST', money(order.tax - cgst)]] : [['IGST', order.tax]]) ),
    ['Total (INR)', order.total],
  ];
  if (y > 660) { doc.addPage(); y = 40; }
  y += 8;
  totals.forEach(([label, v], n) => {
    if (n === totals.length - 1) bold().fontSize(11);
    doc.text(label, 340, y, { width: 100 }).text(rs(v), 440, y, { width: 115, align: 'right' });
    y += 16;
  });
  normal().fontSize(8).text('This is a computer-generated invoice.', 40, y + 24, { width: 515 });
  doc.end();
}
