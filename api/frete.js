// POST /api/frete  { cep, itens: { florescer: 1, ... } }  ->  { opcoes: [{ id, nome, preco, prazo }] }
// Variáveis de ambiente na Vercel: MELHOR_ENVIO_TOKEN, CEP_ORIGEM, MELHOR_ENVIO_EMAIL
const PRODUTOS = require('./_produtos');
const SERVICOS = { 1: 'pac', 2: 'sedex' }; // Correios PAC e SEDEX no Melhor Envio

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST' });
  const { cep, itens } = req.body || {};
  const destino = String(cep || '').replace(/\D/g, '');
  if (destino.length !== 8) return res.status(400).json({ erro: 'CEP inválido' });

  const products = Object.entries(itens || {})
    .filter(([id, q]) => PRODUTOS[id] && Number(q) > 0)
    .map(([id, q]) => {
      const p = PRODUTOS[id];
      return { id, width: p.largura, height: p.altura, length: p.comprimento, weight: p.peso,
               insurance_value: p.preco / 100, quantity: Math.min(20, Math.floor(Number(q))) };
    });
  if (!products.length) return res.status(400).json({ erro: 'Sacola vazia' });

  try {
    const r = await fetch('https://www.melhorenvio.com.br/api/v2/me/shipment/calculate', {
      method: 'POST',
      headers: {
        Accept: 'application/json', 'Content-Type': 'application/json',
        Authorization: 'Bearer ' + process.env.MELHOR_ENVIO_TOKEN,
        'User-Agent': 'Site Kelly Petrucci (' + (process.env.MELHOR_ENVIO_EMAIL || 'contato@exemplo.com') + ')',
      },
      body: JSON.stringify({ from: { postal_code: process.env.CEP_ORIGEM }, to: { postal_code: destino }, products, services: '1,2' }),
    });
    const lista = await r.json();
    if (!r.ok || !Array.isArray(lista)) return res.status(502).json({ erro: 'Frete indisponível' });
    const opcoes = lista
      .filter(o => !o.error && SERVICOS[o.id])
      .map(o => ({ id: SERVICOS[o.id], nome: 'Correios ' + o.name, preco: Number(o.custom_price || o.price), prazo: o.custom_delivery_time || o.delivery_time }));
    res.status(200).json({ opcoes });
  } catch (e) {
    res.status(502).json({ erro: 'Frete indisponível' });
  }
};
