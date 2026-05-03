import cron from 'node-cron';
import { getActiveProducts, addPriceRecord, getThreshold } from './db';
import { fetchAmazonPrice } from './scraper';
import { sendPriceAlert } from './email';

let isRunning = false;

async function scrapeAllProducts() {
  if (isRunning) {
    console.log('[Scheduler] Já está em execução. Ignorando.');
    return;
  }
  isRunning = true;
  console.log(`[${new Date().toISOString()}] Iniciando scraping paralelo...`);

  const products = getActiveProducts();
  if (products.length === 0) {
    console.log('Nenhum produto ativo para monitorar.');
    isRunning = false;
    return;
  }

  const threshold = getThreshold();
  const results = await Promise.allSettled(
    products.map(async (product) => {
      console.log(`🔍 Scraping: ${product.name} (${product.url})`);
      const price = await fetchAmazonPrice(product.url);
      if (price === null) {
        console.warn(`❌ Falha ao obter preço de ${product.name}`);
        return null;
      }
      addPriceRecord(product.id, price);
      console.log(`✅ ${product.name}: R$ ${price}`);
      if (price <= threshold) {
        await sendPriceAlert(product.name, price, threshold);
      }
      return { product, price };
    })
  );

  const succeeded = results.filter(r => r.status === 'fulfilled' && r.value !== null).length;
  console.log(`Scraping concluído: ${succeeded}/${products.length} produtos com sucesso.`);
  isRunning = false;
}

export async function startScheduler() {
  console.log('🕒 Iniciando scheduler diário...');
  await scrapeAllProducts(); // executa imediatamente
  cron.schedule('0 0 * * *', scrapeAllProducts); // a cada 24h
  console.log('✅ Agendado: scraping diário à meia-noite.');
}
