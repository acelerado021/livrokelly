// Catálogo conferido no servidor: o preço que vale é este, nunca o que vem do navegador.
// Preços em centavos. Medidas da embalagem em cm e peso em kg (ajustar com os dados reais dos livros).
// Mantenha os preços iguais aos do CONFIG no index.html.
module.exports = {
  florescer:     { nome: 'Livro Florescer',                         preco: 4990,  peso: 0.30, largura: 16, altura: 3, comprimento: 23 },
  transformadas: { nome: 'Livro Transformadas',                     preco: 5990,  peso: 0.35, largura: 16, altura: 3, comprimento: 23 },
  lamparinas:    { nome: 'Devocional Lamparinas',                   preco: 4990,  peso: 0.30, largura: 16, altura: 3, comprimento: 23 },
  combo:         { nome: 'Coleção completa (Florescer, Transformadas e Lamparinas)', preco: 13990, peso: 0.95, largura: 16, altura: 9, comprimento: 23 },
};
