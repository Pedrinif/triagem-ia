# Triagem de atendimento com IA

API que recebe a mensagem de um cliente, usa uma IA **local e gratuita** (Ollama) para fazer a triagem e devolve um JSON estruturado:

```json
{ "categoria": "status_pedido", "urgencia": "alta", "resposta_sugerida": "..." }
```

> **Projeto fictício.** A "UltraBebidas" é uma distribuidora inventada para este exemplo, sem ligação com nenhuma empresa ou marca real.

> 🚧 Em construção. Este README é um esqueleto e será completado no fim do projeto.

## O problema

_(A completar.)_ A UltraBebidas vende bebidas por palete para empresas, que mandam o próprio caminhão buscar a carga. Toda a conversa acontece por mensagem, e a equipe precisa saber **o que é urgente** (motorista parado esperando liberação) antes de ler tudo.

## Como funciona

_(A completar: fluxo da mensagem, validação com Zod, retry e `revisao_humana`.)_

## Como rodar

```bash
cp .env.example .env      # ajuste a senha do banco
docker compose up --build
```

Na primeira vez, baixe o modelo de IA dentro do container do Ollama (cerca de 2 GB, fica salvo num volume):

```bash
docker compose exec ollama ollama pull llama3.2
```

Teste a API:

```bash
curl -X POST localhost:3000/mensagens \
  -H 'Content-Type: application/json' \
  -d '{"texto": "meu motorista ta parado no portao faz 3 horas e a saida nao liberou"}'

curl localhost:3000/mensagens   # lista as últimas mensagens salvas
```

Para medir a acurácia (precisa de Node 22+ e dos containers no ar):

```bash
npm install
npm run eval
```

O relatório completo sai em [`eval/RESULTADOS.md`](eval/RESULTADOS.md).

## Resultados do eval

São 50 mensagens da UltraBebidas rotuladas à mão (categoria e urgência), em [`eval/mensagens.json`](eval/mensagens.json), com as regras em [`eval/categorias.md`](eval/categorias.md). `npm run eval` roda cada uma na IA e compara com o rótulo.

Modelo: `llama3.2` (3 bilhões de parâmetros), rodando só na CPU dentro do Docker.

| versão do prompt | categoria | urgência | categoria **e** urgência |
|---|---|---|---|
| v1: regras em texto corrido | 62% | 62% | 46% |
| v2: perguntas em ordem fixa + 12 exemplos | **72%** | 64% | 46% |
| v3: urgência com valor padrão por categoria | 70% | **68%** | **50%** (25 de 50) |

Relatórios completos de cada versão em [`eval/historico/`](eval/historico/). Nenhuma das 50 mensagens caiu em `revisao_humana`: o JSON com schema forçado e a validação com Zod sempre deram um formato válido. O problema é o julgamento do modelo, não o formato.

**O que o eval mostrou:**
- Na v1, `reclamacao` acertava 100%, mas só porque a IA jogava nela tudo o que tinha pressa. Ler só o acerto por categoria enganava; a matriz de confusão mostrou o problema.
- A v2 foi a mudança que mais rendeu: `novo_pedido` foi de 1 para 6 acertos em 8.
- A v3 melhorou a urgência, mas a IA passou a marcar como `spam` mensagens de clientes reais ("me manda a tabela de preços"). É o erro mais caro, porque um cliente pode ficar sem resposta.
- De uma versão para outra a diferença é de 1 ou 2 mensagens em 50. Isso indica que o modelo chegou ao limite do que o prompt consegue.

**Limites desta medição:** eu ajustei o prompt olhando os mesmos 50 casos usados para medir, então os números tendem a ser otimistas para mensagens novas. Os exemplos do prompt são inventados à parte, e um teste automático (`src/prompt.test.ts`) garante que nenhum é cópia do gabarito.

## O que aprendi

_(A completar.)_

## Como eu rodaria isso na AWS

_(A completar: só teoria, com diagrama.)_

## Stack

Node.js · TypeScript · Express · PostgreSQL · Prisma · Zod · Vitest · Docker Compose · Ollama
