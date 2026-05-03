import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'price-monitor.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS price_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    price REAL NOT NULL,
    recorded_at TEXT NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

const count = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
if (count.count === 0) {
  db.prepare(`INSERT INTO products (name, url, active) VALUES (?, ?, ?)`).run(
    'Produto Exemplo (Amazon)',
    'https://www.amazon.com/dp/B08N5WRWNW',
    1
  );
}

const thresholdSetting = db.prepare(`SELECT value FROM app_settings WHERE key = 'threshold'`).get();
if (!thresholdSetting) {
  db.prepare(`INSERT INTO app_settings (key, value) VALUES (?, ?)`).run('threshold', '100');
}

export default db;

export interface Product {
  id: number;
  name: string;
  url: string;
  active: number;
}

export function getAllProducts(): Product[] {
  const stmt = db.prepare(`SELECT * FROM products ORDER BY id DESC`);
  return stmt.all() as Product[];
}

export function getActiveProducts(): Product[] {
  const stmt = db.prepare(`SELECT * FROM products WHERE active = 1`);
  return stmt.all() as Product[];
}

export function addProduct(name: string, url: string, active: number = 1): number {
  const stmt = db.prepare(`INSERT INTO products (name, url, active) VALUES (?, ?, ?)`);
  const result = stmt.run(name, url, active);
  return result.lastInsertRowid as number;
}

export function updateProduct(id: number, name?: string, url?: string, active?: number): void {
  const fields: string[] = [];
  const values: any[] = [];
  if (name !== undefined) { fields.push('name = ?'); values.push(name); }
  if (url !== undefined) { fields.push('url = ?'); values.push(url); }
  if (active !== undefined) { fields.push('active = ?'); values.push(active); }
  if (fields.length === 0) return;
  values.push(id);
  const stmt = db.prepare(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`);
  stmt.run(...values);
}

export function deleteProduct(id: number): void {
  const stmt = db.prepare(`DELETE FROM products WHERE id = ?`);
  stmt.run(id);
}

export interface PriceRecord {
  id: number;
  product_id: number;
  price: number;
  recorded_at: string;
}

export function addPriceRecord(productId: number, price: number): void {
  if (price === null || isNaN(price)) {
    console.warn(`[Produto ${productId}] Preço inválido - não salvo`);
    return;
  }
  const stmt = db.prepare(`INSERT INTO price_history (product_id, price, recorded_at) VALUES (?, ?, ?)`);
  stmt.run(productId, price, new Date().toISOString());
}

export function getPriceHistory(productId: number, limit: number = 100): PriceRecord[] {
  const stmt = db.prepare(`
    SELECT * FROM price_history 
    WHERE product_id = ? 
    ORDER BY recorded_at ASC 
    LIMIT ?
  `);
  return stmt.all(productId, limit) as PriceRecord[];
}

export function getThreshold(): number {
  const row = db.prepare(`SELECT value FROM app_settings WHERE key = 'threshold'`).get() as { value: string } | undefined;
  return row ? parseFloat(row.value) : 100;
}

export function setThreshold(value: number): void {
  db.prepare(`INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)`).run('threshold', value.toString());
}
