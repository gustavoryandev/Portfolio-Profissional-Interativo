// Only comments, display strings and exercise names are localized. The
// identifiers, data keys, control flow, amounts and file names are shared.
const spanishCopy = {
  'bro-fit': {
    'Adaptacao em Python de Plano.java e MainTest.java.': 'Adaptación en Python de Plano.java y MainTest.java.',
    'Altere a ficha e os filtros abaixo, depois execute.': 'Modifica la rutina y los filtros de abajo. Luego ejecuta el código.',
    'Demonstracao da ficha de treino do Bro Fit.': 'Demostración de una rutina de entrenamiento de Bro Fit.',
    'Demonstracao autocontida baseada em Plano.java e MainTest.java.': 'Demostración autónoma basada en Plano.java y MainTest.java.',
    'Agachamento Livre': 'Sentadilla libre',
    'Supino Reto': 'Press de banca',
    'Rosca Direta': 'Curl de bíceps',
    'Leg Press': 'Prensa de piernas',
    'Ficha de ': 'Rutina de ',
    'Exercicios com ': 'Ejercicios con ',
    'Exercicios encontrados:': 'Ejercicios encontrados:',
  },
  cart: {
    'Adaptacao em Python de Carrinho.java, Produto.java e Item.java.': 'Adaptación en Python de Carrinho.java, Produto.java e Item.java.',
    'Edite os pares (codigo, quantidade) do pedido.': 'Edita los pares (código, cantidad) del pedido.',
    'Precos em centavos para manter a precisao.': 'Precios en centavos para mantener la precisión.',
    'Demonstracao autocontida. Precos em centavos.': 'Demostración autónoma. Precios en centavos.',
    'Camiseta Algodao': 'Camiseta de algodón',
    'Calca Jeans': 'Pantalón de mezclilla',
    'Tenis Esportivo': 'Calzado deportivo',
    'CARRINHO | Fatura': 'CARRITO | Factura',
    'Produto {codigo} nao encontrado': 'No se encontró el producto {codigo}',
    'Quantidade invalida para ': 'Cantidad no válida para ',
    'Estoque insuficiente para ': 'Existencias insuficientes para ',
    'Pedido invalido ou estoque insuficiente:': 'Pedido no válido o existencias insuficientes:',
    'ESTOQUE RESTANTE': 'EXISTENCIAS RESTANTES',
    ' em estoque': ' en inventario',
  },
  free: {
    'Escreva seu codigo aqui / Write your code here': 'Escribe tu código aquí',
    'Mantenha a classe Main / Keep the Main class': 'Conserva la clase Main',
    'Hello, world!': '¡Hola, mundo!',
  },
};

export function spanishExample(example, code) {
  for (const [source, value] of Object.entries(spanishCopy[example])) code = code.replaceAll(source, value);
  return code;
}
