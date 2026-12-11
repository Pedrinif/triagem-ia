# Resultado do eval

Modelo: `llama3.2` · 2026-12-11 · 108 s para 50 mensagens

| métrica | acertos | % |
|---|---|---|
| categoria | acertou 36 de 50 | 72% |
| urgência | acertou 32 de 50 | 64% |
| categoria **e** urgência | acertou 23 de 50 | 46% |

Mensagens que caíram em `revisao_humana` (a IA falhou duas vezes): **0**

## Acerto de categoria, por categoria

| categoria | acertos | % |
|---|---|---|
| novo_pedido | 6 de 8 | 75% |
| orcamento | 3 de 7 | 43% |
| status_pedido | 4 de 8 | 50% |
| reclamacao | 10 de 10 | 100% |
| duvida | 5 de 9 | 56% |
| spam | 8 de 8 | 100% |

## Matriz de confusão

Linhas = categoria do gabarito. Colunas = o que a IA respondeu.

| esperada \ obtida | novo_pedido | orcamento | status_pedido | reclamacao | duvida | spam | revisao_humana |
|---|---|---|---|---|---|---|---|
| **novo_pedido** | 6 | 0 | 0 | 1 | 1 | 0 | 0 |
| **orcamento** | 1 | 3 | 0 | 0 | 3 | 0 | 0 |
| **status_pedido** | 1 | 0 | 4 | 2 | 1 | 0 | 0 |
| **reclamacao** | 0 | 0 | 0 | 10 | 0 | 0 | 0 |
| **duvida** | 2 | 0 | 0 | 1 | 5 | 1 | 0 |
| **spam** | 0 | 0 | 0 | 0 | 0 | 8 | 0 |

## Erros (27)

- **#1** "Bom dia, preciso de 26 paletes de long pra retirar quinta, consegue?"
  - esperado: `novo_pedido/media` → obtido: `novo_pedido/alta`
- **#2** "quanto tá o palete de lata? tem desconto se eu levar a carga completa?"
  - esperado: `orcamento/baixa` → obtido: `orcamento/media`
- **#5** "bom dia, vcs tem palete fechado pra eu retirar semana q vem? preciso de 4"
  - esperado: `novo_pedido/media` → obtido: `duvida/baixa`
- **#6** "separa 2 paletes de lata pra mim, meu motorista busca sexta"
  - esperado: `novo_pedido/media` → obtido: `novo_pedido/alta`
- **#7** "qual o menor pedido que vcs vendem? queria testar com meio palete"
  - esperado: `duvida/baixa` → obtido: `novo_pedido/baixa`
- **#12** "meu caminhão ja pode entrar? e se der, já me reserva mais 3 paletes pra sábado"
  - esperado: `status_pedido/media` → obtido: `status_pedido/alta`
- **#13** "quanto tá o palete de long neck? se for bom preço eu fecho 10"
  - esperado: `orcamento/baixa` → obtido: `orcamento/media`
- **#15** "da pra montar palete misto, metade lata e metade long neck?"
  - esperado: `duvida/baixa` → obtido: `novo_pedido/media`
- **#16** "e aí quanto ta o palete de retornavel hj? ontem tava 11mil"
  - esperado: `orcamento/baixa` → obtido: `duvida/baixa`
- **#17** "preciso de cotação pra 8 paletes de lata e 2 de long, retirada dia 20"
  - esperado: `orcamento/media` → obtido: `orcamento/alta`
- **#19** "o produto veio com validade de 20 dias, assim fica dificil de vender"
  - esperado: `reclamacao/media` → obtido: `reclamacao/alta`
- **#21** "vcs trabalham sabado? preciso saber pra mandar o motorista"
  - esperado: `duvida/media` → obtido: `duvida/baixa`
- **#23** "oi boa noite, peguei seu contato num grupo, vc vende bebida?"
  - esperado: `duvida/baixa` → obtido: `spam/baixa`
- **#24** "preciso de 2 paletes ainda hoje, acabou tudo aqui no mercado"
  - esperado: `novo_pedido/alta` → obtido: `reclamacao/alta`
- **#25** "pedido 2318 ta liberado pra carregar? meu motorista sai de ai a hora que liberar"
  - esperado: `status_pedido/media` → obtido: `status_pedido/alta`
- **#26** "o ted de ontem ja caiu ai? me manda o comprovante se puder"
  - esperado: `status_pedido/media` → obtido: `reclamacao/alta`
- **#30** "boa tarde, é da distribuidora? me manda a tabela de precos"
  - esperado: `orcamento/baixa` → obtido: `duvida/baixa`
- **#34** "o fiscal parou meu caminhão na estrada e ta pedindo a nota do pedido 2290, manda agora por favor"
  - esperado: `status_pedido/alta` → obtido: `reclamacao/alta`
- **#35** "ta cheio o patio hoje? to saindo daqui pra ai agora"
  - esperado: `duvida/media` → obtido: `duvida/baixa`
- **#36** "cheguei e tem 6 caminhoes na minha frente, quanto tempo vai levar?"
  - esperado: `status_pedido/media` → obtido: `duvida/alta`
- **#39** "preciso de 12 paletes de lata ate sexta, quanto fica?"
  - esperado: `orcamento/media` → obtido: `novo_pedido/media`
- **#40** "vou mandar o caminhao amanha as 7h pra pegar os 20 paletes, ta separado?"
  - esperado: `status_pedido/alta` → obtido: `novo_pedido/alta`
- **#44** "qual a chave do pix? é no cnpj?"
  - esperado: `duvida/media` → obtido: `duvida/baixa`
- **#45** "preciso de 40 paletes de long, vou mandar 2 caminhoes na quarta"
  - esperado: `novo_pedido/media` → obtido: `novo_pedido/alta`
- **#46** "queria 10 caixas de lata, da pra retirar hj ainda?"
  - esperado: `novo_pedido/alta` → obtido: `novo_pedido/media`
- **#47** "tem promocao de fim de ano? queria aproveitar pra encher o estoque"
  - esperado: `orcamento/baixa` → obtido: `duvida/baixa`
- **#50** "preciso da nota fiscal em outro cnpj, diferente do que fiz o pedido, da pra trocar?"
  - esperado: `duvida/media` → obtido: `reclamacao/alta`
