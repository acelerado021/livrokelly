// POST /api/checkout  { itens, frete: 'pac'|'sedex', cep, endereco, cliente }  ->  { url }
// Recalcula produtos e frete no servidor e cria o link de pagamento na InfinitePay.
// Variáveis de ambiente na Vercel: INFINITEPAY_HANDLE (InfiniteTag, sem o $), SITE_URL, e as do frete.
const PRODUTOS = require('./_produtos');
const calcularFrete = require('./frete');

async function freteServidor(cep, itens) {
  // reaproveita a função de frete chamando-a em memória
  let out;
  await calcularFrete({ method: 'POST', body: { cep, itens } },
    { status() { return this; }, json(d) { out = d; return this; } });
  return (out && out.opcoes) || [];
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST' });
  const { itens, frete, cep, endereco = {}, cliente = {} } = req.body || {};

  const items = Object.entries(itens || {})
    .filter(([id, q]) => PRODUTOS[id] && Number(q) > 0)
    .map(([id, q]) => ({ quantity: Math.min(20, Math.floor(Number(q))), price: PRODUTOS[id].preco, description: PRODUTOS[id].nome }));
  if (!items.length) return res.status(400).json({ erro: 'Sacola vazia' });

  const opcoes = await freteServidor(cep, itens);
  const escolhido = opcoes.find(o => o.id === frete);
  if (!escolhido) return res.status(400).json({ erro: 'Frete inválido, calcule de novo' });
  items.push({ quantity: 1, price: Math.round(escolhido.preco * 100), description: 'Frete ' + escolhido.nome });

  const pedido = 'KP' + Date.now().toString(36).toUpperCase();
  const tel = String(cliente.telefone || '').replace(/\D/g, '');
  try {
    const r = await fetch('https://api.infinitepay.io/invoices/public/checkout/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        handle: process.env.INFINITEPAY_HANDLE,
        order_nsu: pedido,
        redirect_url: (process.env.SITE_URL || '') + '/?pedido=' + pedido,
        items,
        customer: { name: cliente.nome, email: cliente.email, phone_number: tel ? '+55' + tel : undefined },
        address: { cep: String(cep).replace(/\D/g, ''), street: endereco.rua, number: endereco.numero,
                   complement: endereco.complemento, neighborhood: endereco.bairro, city: endereco.cidade, state: endereco.uf },
      }),
    });
    const d = await r.json();
    if (!r.ok || !d.url) return res.status(502).json({ erro: 'Pagamento indisponível' });
    res.status(200).json({ url: d.url, pedido });
  } catch (e) {
    res.status(502).json({ erro: 'Pagamento indisponível' });
  }
};
