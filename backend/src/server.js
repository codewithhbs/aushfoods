import mongoose from 'mongoose';
import { env } from './env.js';
import { app } from './app.js';
import { PackModel } from './models/commerce.js';
import { ProductModel } from './models/catalog.js';
import { AdminUserModel } from './models/admin.js';
import { razorpayOn, releaseExpired } from './services/razorpay.js';

async function main() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(env.mongoUri);
  console.log(`MongoDB connected (database: ${mongoose.connection.name})`);
  // Unpaid online orders give their stock back after half an hour.
  if (razorpayOn()) setInterval(() => releaseExpired().catch((e) => console.warn('[razorpay]', e.message)), Number(process.env.SWEEP_MS || 5 * 60_000)).unref();
  const host = process.env.HOST || '127.0.0.1';
  app.listen(env.port, host, async () => {
    console.log(`API on http://${host}:${env.port}`);
    console.log(`Mode: ${env.isProd ? 'production' : 'development'} | site: ${env.siteUrl}`);
    const inShop = await ProductModel.find({ inShop: true, published: true }).distinct('_id');
    const sellable = (await PackModel.find({ product: { $in: inShop }, active: true, price: { $gt: 0 } }).distinct('product')).length;
    console.log(`Products: ${await ProductModel.countDocuments()} total, ${sellable} on sale in the shop`);
    if (!sellable) console.log('  Shop is empty: add a price in Admin > Variants and stock, or run "npm run demo-shop" for test data.');
    if (!(await AdminUserModel.exists({}))) console.log('  No admin yet: set ADMIN_EMAIL and ADMIN_PASSWORD in .env, then "npm run seed".');
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
