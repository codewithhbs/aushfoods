/**
 * TEST DATA ONLY. Puts every published product on sale with a made-up price so the shop, cart and checkout can be tried.
 *   npm run demo-shop             add
 *   npm run demo-shop -- --remove take it all off again
 */
import mongoose from 'mongoose';
import { env } from '../env.js';
import { ProductModel } from '../models/catalog.js';
import { PackModel } from '../models/commerce.js';
import { bustCache, redis } from '../services/redis.js';

async function main() {
  if (env.isProd) throw new Error('demo-shop is for local testing. It does not run with NODE_ENV=production.');
  await mongoose.connect(env.mongoUri);
  if (process.argv.includes('--remove')) {
    const ids = await PackModel.find({ sku: /^DEMO-/ }).distinct('product');
    await PackModel.deleteMany({ sku: /^DEMO-/ });
    for (const id of ids) if (!(await PackModel.exists({ product: id }))) await ProductModel.updateOne({ _id: id }, { inShop: false });
    console.log(`Removed demo prices from ${ids.length} products.`);
  } else {
    let n = 0;
    for (const product of await ProductModel.find({ published: true })) {
      if (await PackModel.exists({ product: product._id })) continue; // never touch real prices
      // Same made-up price for the same product on every run: 150 to 940 rupees.
      const price = 150 + ([...product.slug].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 80) * 10;
      await PackModel.create({ product: product._id, label: '1 kg', options: ['1 kg'], sku: `DEMO-${product.slug}`, price, stock: 50 });
      await ProductModel.updateOne({ _id: product._id }, { inShop: true, optionNames: ['Pack size'] });
      n++;
    }
    console.log(`Added DEMO prices to ${n} products. Remove with: npm run demo-shop -- --remove`);
  }
  if (redis.status !== 'ready') await new Promise((done) => { redis.once('ready', done); setTimeout(done, 1500); });
  await bustCache();
  redis.disconnect();
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
