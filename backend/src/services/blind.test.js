import { test } from 'node:test';
import assert from 'node:assert/strict';
import { factoryMessage } from './blind.js';

const buyer = { name: 'Sarah Jenkins', company: 'PureVital Nutrition', phone: '+1 415 890 2231', email: 'sarah@purevital.com' };

test('factory message never carries buyer identity', () => {
  const msg = factoryMessage(
    {
      productName: 'Beetroot Powder for PureVital',
      quantity: 500,
      unit: 'kg',
      form: 'Spray-Dried (ask Sarah)',
      mesh: '100 Mesh, call +1 415 890 2231',
      keySpec: 'Betanin ≥ 0.8% — mail sarah@purevital.com or visit purevital.com',
      certifications: ['FSSAI', 'Jenkins private standard'],
      packaging: '25 kg HDPE drum, attn: Sarah Jenkins, PureVital Nutrition, 14158902231',
    },
    buyer,
  );
  assert.doesNotMatch(msg, /sarah|jenkins|purevital|415|890|@/i);
  assert.match(msg, /Beetroot Powder/);
  assert.match(msg, /500 kg/);
  assert.match(msg, /100 Mesh/);
  assert.match(msg, /25 kg HDPE drum/);
});

test('ordinary spec numbers survive', () => {
  const msg = factoryMessage(
    { productName: 'Vitamin blend', quantity: 2, unit: 'mt', keySpec: '100000 IU/g, 2.5%', packaging: '25 kg' },
    buyer,
  );
  assert.match(msg, /100000 IU\/g/);
  assert.match(msg, /2 MT/);
});
