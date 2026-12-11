# Categorias e urgência

Negócio fictício: **UltraBebidas**, distribuidora B2B de bebidas que vende **por palete** (um caminhão leva cerca de 26 paletes, mas também há pedidos menores e maiores). Quem escreve são clientes empresariais: mercados, bares grandes e revendedores.

**A UltraBebidas não entrega.** O cliente manda o **caminhão e o motorista dele** buscar a carga (retirada). A empresa libera o motorista **duas vezes**:
1. **Entrada:** quando o pátio está livre pra carregar.
2. **Saída:** só depois que o pagamento (**pix, TED ou dinheiro**, nunca boleto) cai.

> Projeto fictício, sem ligação com nenhuma empresa ou marca real.

Regra de ouro: a triagem classifica a **intenção** da mensagem, não valida regra de negócio. Se o pedido está abaixo do mínimo, ele continua sendo `novo_pedido`. Quem decide o que fazer é a equipe.

Se você hesitar pra rotular uma mensagem, a regra abaixo está mal definida. Ajuste a regra, não o rótulo.

## Categorias

| categoria | quando usar | exemplo |
|---|---|---|
| `novo_pedido` | quer comprar, com produto e/ou quantidade | "fecha 3 paletes de long neck pra quinta" |
| `orcamento` | quer preço ou condição **antes de decidir** comprar | "quanto tá o palete fechado? tem desconto pra carga completa?" |
| `status_pedido` | quer saber em que ponto está algo que já pediu: liberação de entrada ou saída, pagamento confirmado, nota | "meu caminhão do pedido 2210 já pode entrar pra carregar?" |
| `reclamacao` | algo deu errado e a pessoa está insatisfeita | "veio palete avariado e a nota está errada" |
| `duvida` | pergunta geral sobre a empresa, prazo, frete ou regras | "vocês aceitam TED ou só pix e dinheiro?" |
| `spam` | propaganda, golpe ou assunto sem relação com a distribuidora | "GANHE R$5000 por dia, clique aqui" |

## Urgência

| urgência | quando usar |
|---|---|
| `alta` | prazo de hoje ou amanhã, motorista parado esperando liberação, produto avariado, cliente irritado ou dinheiro em jogo |
| `media` | precisa de resposta logo, mas sem prazo estourando |
| `baixa` | informação sem pressa. **Todo spam é `baixa`.** |

## Casos de borda (decisões já tomadas)

- Mensagem com dois assuntos: vale o **assunto principal**, o primeiro que a pessoa quer resolver.
- "Quanto tá o palete? se tiver bom eu já fecho": `orcamento`, porque ainda não decidiu.
- "Fecha 2 paletes, pode mandar o valor junto": `novo_pedido`, porque a decisão já foi tomada.
- Motorista esperando e cliente **irritado ou reclamando** (ex.: "ninguém libera, assim não dá"): `reclamacao`, urgência `alta`.
- Pergunta de status **sem reclamação**, mesmo com motorista parado: `status_pedido`.
- Quantidade fora do normal (meio palete, 3 caixas, 40 paletes): continua `novo_pedido`.

- **Relatar um problema** ("meu motorista está parado há 3 horas") é `reclamacao`, mesmo sem palavrão. **Perguntar** ("já confirmou? meu motorista está esperando") é `status_pedido`.
- Perguntar só se o caminhão **já pode entrar** (sem dizer que ele está parado esperando) é `status_pedido` com urgência `media`.
- `alta` por prazo vale para **hoje ou amanhã** (ex.: "amanhã às 7h"). Dias à frente ("quinta", "dia 20") são `media`.
- Produto **avariado ou faltando** é `alta`. Validade curta é `media`.
- Nota fiscal de um pedido (inclusive pedida por fiscal na estrada) é `status_pedido`.
- Pergunta sobre o pátio ou a fila em geral, sem falar de um pedido dele, é `duvida`. Sobre a vez dele na fila é `status_pedido`.
- Parceria, oferta de serviço ou mensagem para número errado é `spam`.

Quando aparecer um caso novo que te fez hesitar, anote aqui a decisão.
