# Site Kelly Petrucci

Página de apresentação com venda dos livros **Florescer** e **Lamparinas** e link para a mentoria **Gestão Ministerial**.

- `index.html`: o site (preços e WhatsApp no bloco `CONFIG`, no fim do arquivo)
- `api/frete.js`: frete pelo Melhor Envio (Correios PAC e SEDEX)
- `api/checkout.js`: cria o link de pagamento na InfinitePay
- `api/_produtos.js`: preços (em centavos), medidas e peso dos livros. **Mantenha os preços iguais aos do `CONFIG`.**

## Variáveis de ambiente na Vercel (Settings → Environment Variables)

| Nome | O que é |
|---|---|
| `MELHOR_ENVIO_TOKEN` | token da API do Melhor Envio |
| `MELHOR_ENVIO_EMAIL` | e-mail da conta do Melhor Envio (vai no User-Agent) |
| `CEP_ORIGEM` | CEP de onde os livros saem, só números |
| `INFINITEPAY_HANDLE` | InfiniteTag da InfinitePay, sem o `$` |
| `SITE_URL` | endereço do site, ex.: `https://kellypetrucci.com.br` |

Depois de cadastrar as variáveis, faça um novo deploy.
