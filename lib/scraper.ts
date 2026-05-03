import axios from 'axios';
import * as cheerio from 'cheerio';

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
];
const TIMEOUT = 15000;

function randomUserAgent(): string {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

async function fetchHtml(url: string, retries = 2): Promise<string | null> {
  for (let i = 0; i <= retries; i++) {
    try {
      const { data } = await axios.get(url, {
        headers: {
          'User-Agent': randomUserAgent(),
          'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
        },
        timeout: TIMEOUT
      });
      return data;
    } catch (error) {
      console.error(`Tentativa ${i+1} falhou para ${url}: ${error.message}`);
      if (i === retries) return null;
      await new Promise(resolve => setTimeout(resolve, 2000 * (i+1)));
    }
  }
  return null;
}

export async function fetchAmazonPrice(productUrl: string): Promise<number | null> {
  const html = await fetchHtml(productUrl);
  if (!html) return null;

  const $ = cheerio.load(html);
  
  // Seletores específicos para o preço à vista (evitar parcelas)
  const selectors = [
    '#corePrice_desktop .a-price .a-offscreen',   // preço principal desktop
    '#priceblock_ourprice',                         // preço clássico
    '#priceblock_dealprice',                        // preço em promoção
    'span.a-price[data-a-size="xl"] span.a-offscreen',
    '.a-price .a-offscreen',                        // fallback genérico
    // Seletor para o preço "com cashback" ou similar? Evitar.
  ];

  let priceText: string | null = null;
  for (const sel of selectors) {
    const el = $(sel).first();
    const text = el.text().trim();
    if (text && /[\d,.]/.test(text)) {
      priceText = text;
      break;
    }
  }

  // Se encontrou, limpar e converter
  if (priceText) {
    // Remove "R$", espaços, e substitui vírgula decimal por ponto
    let cleaned = priceText.replace(/[^\d,.-]/g, '').replace(',', '.');
    // Pega apenas o primeiro número (caso haja "1996,00" ou "1.996,00")
    const numeric = parseFloat(cleaned);
    if (!isNaN(numeric)) {
      return numeric;
    }
  }

  // Fallback: buscar no corpo da página padrão de preço (cuidado com falsos)
  const bodyText = $('body').text();
  const priceMatch = bodyText.match(/R?\$?\s*([\d]{1,3}(?:[.,][\d]{3})*(?:[.,][\d]{2})?)/i);
  if (priceMatch) {
    let raw = priceMatch[1].replace(/\./g, '').replace(',', '.');
    const numeric = parseFloat(raw);
    if (!isNaN(numeric)) return numeric;
  }

  console.warn(`Nenhum preço encontrado para ${productUrl}`);
  return null;
}
