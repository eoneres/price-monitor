'use client';
import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Product {
  id: number;
  name: string;
  url: string;
  active: number;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [threshold, setThreshold] = useState(100);
  const [newProduct, setNewProduct] = useState({ name: '', url: '' });
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProductsAndThreshold = async () => {
    const [prodRes, threshRes] = await Promise.all([fetch('/api/products'), fetch('/api/threshold')]);
    const prods = await prodRes.json();
    const { threshold: thresh } = await threshRes.json();
    setProducts(prods);
    setThreshold(thresh);
    if (prods.length > 0 && !selectedProductId) setSelectedProductId(prods[0].id);
    setLoading(false);
  };

  const fetchHistory = async (productId: number) => {
    const res = await fetch(`/api/products/${productId}/history`);
    const data = await res.json();
    setHistory(data);
  };

  useEffect(() => {
    fetchProductsAndThreshold();
  }, []);

  useEffect(() => {
    if (selectedProductId) fetchHistory(selectedProductId);
  }, [selectedProductId]);

  const updateThreshold = async (newVal: number) => {
    await fetch('/api/threshold', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ threshold: newVal }) });
    setThreshold(newVal);
  };

  const addProduct = async () => {
    if (!newProduct.name || !newProduct.url) return alert('Preencha nome e URL');
    await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newProduct) });
    setNewProduct({ name: '', url: '' });
    await fetchProductsAndThreshold();
  };

  const toggleActive = async (id: number, currentActive: number) => {
    const newActive = currentActive === 1 ? 0 : 1;
    await fetch('/api/products', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, active: newActive }) });
    await fetchProductsAndThreshold();
  };

  const deleteProduct = async (id: number) => {
    if (!confirm('Remover este produto?')) return;
    await fetch('/api/products', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    if (selectedProductId === id) setSelectedProductId(null);
    await fetchProductsAndThreshold();
  };

  const manualScrape = async () => {
    setLoading(true);
    const res = await fetch('/api/scrape', { method: 'POST' });
    const data = await res.json();
    if (data.error) alert(data.error);
    else alert(`Scraping concluído. ${data.results.filter(r => r.price).length} produtos atualizados.`);
    if (selectedProductId) fetchHistory(selectedProductId);
    setLoading(false);
  };

  const sendTestEmail = async () => {
    await fetch('/api/send-test-email', { method: 'POST' });
    alert('Teste de email enviado. Verifique o terminal.');
  };

  const selectedProduct = products.find(p => p.id === selectedProductId);
  const currentPrice = history.length > 0 ? history[history.length - 1].price : null;

  return (
    <main style={{ padding: '1.5rem', maxWidth: '1200px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>📊 Price Monitor - Múltiplos Produtos</h1>
      <p style={{ color: '#4b5563' }}>Scraping real da Amazon a cada 24h (em paralelo).</p>

      {/* Barra de ações */}
      <div style={{ display: 'flex', gap: '1rem', margin: '1rem 0', flexWrap: 'wrap' }}>
        <button onClick={manualScrape} style={{ background: '#2563eb', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem' }}>🔄 Scrape Agora (todos ativos)</button>
        <button onClick={sendTestEmail} style={{ background: '#10b981', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem' }}>📧 Testar Email</button>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>Limite global R$:</span>
          <input type="number" value={threshold} onChange={e => updateThreshold(parseFloat(e.target.value))} style={{ border: '1px solid #ccc', borderRadius: '0.25rem', padding: '0.25rem', width: '80px' }} />
        </label>
      </div>

      {/* Colunas: Lista de produtos + gráfico */}
      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        {/* Lista de produtos */}
        <div style={{ flex: '1', minWidth: '300px', background: '#f9fafb', padding: '1rem', borderRadius: '0.5rem' }}>
          <h2>📦 Produtos Monitorados</h2>
          <div style={{ marginBottom: '1rem' }}>
            <input type="text" placeholder="Nome" value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.25rem' }} />
            <input type="text" placeholder="URL Amazon" value={newProduct.url} onChange={e => setNewProduct({ ...newProduct, url: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.25rem' }} />
            <button onClick={addProduct} style={{ background: '#22c55e', color: 'white', padding: '0.25rem 0.5rem', borderRadius: '0.25rem' }}>+ Adicionar</button>
          </div>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {products.map(p => (
              <li key={p.id} style={{ marginBottom: '0.75rem', padding: '0.5rem', background: selectedProductId === p.id ? '#e2e8f0' : 'white', borderRadius: '0.25rem', cursor: 'pointer' }} onClick={() => setSelectedProductId(p.id)}>
                <div style={{ fontWeight: 'bold' }}>{p.name}</div>
                <div style={{ fontSize: '0.75rem', color: '#4b5563' }}>{p.url.substring(0, 60)}...</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <span style={{ fontSize: '0.75rem', background: p.active ? '#dcfce7' : '#fee2e2', padding: '0.125rem 0.5rem', borderRadius: '0.25rem' }}>{p.active ? '✅ Ativo' : '⏸️ Pausado'}</span>
                  <button onClick={(e) => { e.stopPropagation(); toggleActive(p.id, p.active); }} style={{ fontSize: '0.7rem', background: '#6b7280', color: 'white', padding: '0.125rem 0.5rem', borderRadius: '0.25rem' }}>{p.active ? 'Pausar' : 'Ativar'}</button>
                  <button onClick={(e) => { e.stopPropagation(); deleteProduct(p.id); }} style={{ fontSize: '0.7rem', background: '#ef4444', color: 'white', padding: '0.125rem 0.5rem', borderRadius: '0.25rem' }}>🗑️</button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Gráfico e status do produto selecionado */}
        <div style={{ flex: '2', minWidth: '400px' }}>
          {selectedProduct ? (
            <>
              <h2>{selectedProduct.name}</h2>
              <div style={{ background: '#f3f4f6', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1rem' }}>
                <div><strong>Preço atual:</strong> {currentPrice ? `R$ ${currentPrice}` : 'Indisponível'}</div>
                <div><strong>Status:</strong> {selectedProduct.active ? 'Monitorado ativamente' : 'Pausado (não será scraped)'}</div>
                {currentPrice !== null && currentPrice <= threshold && <div style={{ color: '#dc2626' }}>⚠️ Abaixo do limite global!</div>}
              </div>
              <div style={{ background: 'white', padding: '1rem', borderRadius: '0.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={history}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="recorded_at" tickFormatter={date => new Date(date).toLocaleDateString()} />
                    <YAxis domain={['auto', 'auto']} />
                    <Tooltip labelFormatter={label => new Date(label).toLocaleString()} formatter={value => [`R$ ${value}`, 'Preço']} />
                    <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <p>Selecione um produto para ver o histórico.</p>
          )}
        </div>
      </div>
    </main>
  );
}
