import nodemailer from 'nodemailer';
import { env } from '../env.js';
import { LeadModel } from '../models/lead.js';
import { PageModel, SettingsModel } from '../models/content.js';
import { factoryFields, unitLabel, } from './blind.js';

export const CHANNELS = ['whatsappLead', 'whatsappFactory', 'adminEmail', 'buyerEmail'];

class Skip extends Error {}

/** Meta rejects newlines, tabs and long space runs inside template variables. */
const param = (s, max = 900) => (s.replace(/\s+/g, ' ').trim() || '-').slice(0, max);

async function sendTemplate(to, template, params) {
  const res = await fetch(`https://graph.facebook.com/${env.wa.apiVersion}/${env.wa.phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.wa.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'template',
      template: {
        name: template,
        language: { code: env.wa.lang },
        components: [{ type: 'body', parameters: params.map((text) => ({ type: 'text', text })) }],
      },
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`WhatsApp API ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

async function waRecipient() {
  const s = await SettingsModel.findOne().lean();
  const to = (s?.leadWhatsapp || s?.whatsapp || '').replace(/\D/g, '');
  if (!env.wa.token || !env.wa.phoneId) throw new Skip('WhatsApp API is not configured');
  if (!to) throw new Skip('No WhatsApp number in Settings');
  return to;
}

const specLine = (i) =>
  [i.form, i.mesh, i.purity, i.moisture && `Moisture ${i.moisture}`, i.keySpec].filter(Boolean).join(', ') || 'not specified';

const orderLabel = (t) => (t === 'sample' ? 'R&D Sample' : 'Bulk Order');

export function leadText(lead) {
  const c = lead.contact;
  const items = lead.items.map((i, n) =>
    [
      `${n + 1}. ${i.productName}${i.application ? ` (${i.application})` : ''} - ${i.quantity} ${unitLabel(i.unit)}`,
      `Specs: ${specLine(i)}`,
      i.certifications?.length ? `Certs: ${i.certifications.join(', ')}` : '',
      i.packaging ? `Packaging: ${i.packaging}` : '',
      i.notes ? `Notes: ${i.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  );
  return [
    'New Aushfoods Inquiry',
    `Buyer: ${c.name} (${c.company})`,
    `WhatsApp: ${c.phone} | Email: ${c.email}`,
    `Type: ${orderLabel(lead.orderType)}`,
    '',
    items.join('\n\n'),
  ].join('\n');
}

function mailer() {
  if (!env.smtp.host) throw new Skip('SMTP is not configured');
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    connectionTimeout: 15000,
    socketTimeout: 20000,
  });
}

const senders = {
  async whatsappLead(lead) {
    const to = await waRecipient();
    const products = lead.items
      .map(
        (i) =>
          `${i.productName}${i.application ? ` (${i.application})` : ''}, ${i.quantity} ${unitLabel(i.unit)}, ${specLine(i)}` +
          (i.certifications?.length ? `, Certs: ${i.certifications.join('/')}` : '') +
          (i.notes ? `, Notes: ${i.notes}` : ''),
      )
      .join(' || ');
    const c = lead.contact;
    await sendTemplate(to, env.wa.leadTemplate, [
      param(`${c.name} (${c.company})`, 200),
      param(c.phone, 40),
      param(c.email, 120),
      param(orderLabel(lead.orderType), 40),
      param(products, 500),
    ]);
  },
  // One blind message per product, so each can be forwarded to the right factory.
  async whatsappFactory(lead) {
    const to = await waRecipient();
    for (const item of lead.items) {
      const f = factoryFields(item, lead.contact);
      await sendTemplate(to, env.wa.factoryTemplate, [
        param(f.product, 120),
        param(f.quantity, 40),
        param(f.specs, 320),
        param(f.docs, 150),
        param(f.packing, 150),
      ]);
    }
  },
  async adminEmail(lead) {
    const s = await SettingsModel.findOne().lean();
    if (!s?.email) throw new Skip('No email address in Settings');
    await mailer().sendMail({
      from: env.smtp.from,
      to: s.email,
      replyTo: lead.contact.email,
      subject: `New ${orderLabel(lead.orderType)} enquiry: ${lead.items[0].productName}`,
      text: `${leadText(lead)}\n\nAdmin: ${env.siteUrl}/admin/leads/${lead._id}`,
    });
  },
  async buyerEmail(lead) {
    const [s, page] = await Promise.all([SettingsModel.findOne().lean(), PageModel.findOne({ key: 'quote' }).lean()]);
    const mail = (page?.content )?.acknowledgement || {};
    // Only catalogue names are echoed back, so this form cannot be used to mail arbitrary text to strangers.
    const items = lead.items.map(
      (i) => `- ${i.product ? i.productName : 'Unlisted ingredient'}: ${i.quantity} ${unitLabel(i.unit)}`,
    );
    await mailer().sendMail({
      from: env.smtp.from,
      to: lead.contact.email,
      replyTo: s?.email || undefined,
      subject: mail.subject || 'We received your enquiry',
      text: [mail.body || 'Thank you. Our export desk has received your enquiry.', '', ...items, '', mail.signoff || 'Aushfoods'].join('\n'),
    });
  },
};

/** Send the given channels and record the outcome on the lead. Never throws. */
export async function notifyLead(leadId, channels = CHANNELS) {
  try {
    const lead = await LeadModel.findById(leadId).lean();
    if (!lead) return;
    await Promise.all(
      channels.map(async (channel) => {
        let status = 'sent';
        let error = '';
        try {
          await senders[channel](lead);
        } catch (err) {
          status = err instanceof Skip ? 'skipped' : 'failed';
          error = (err).message.slice(0, 500);
          console.warn(`[notify] lead ${leadId} ${channel} ${status}: ${error}`);
        }
        await LeadModel.updateOne({ _id: leadId }, { $set: { [`notifications.${channel}`]: { status, error, at: new Date() } } });
      }),
    );
  } catch (err) {
    console.error(`[notify] lead ${leadId}:`, err);
  }
}
