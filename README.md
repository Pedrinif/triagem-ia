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

_(A completar: baixar o modelo do Ollama.)_

## Resultados do eval

_(A completar: acurácia nas 50 mensagens rotuladas à mão em [`eval/`](eval/).)_

| métrica | resultado |
|---|---|
| categoria correta | — |
| urgência correta | — |

## O que aprendi

_(A completar.)_

## Como eu rodaria isso na AWS

_(A completar: só teoria, com diagrama.)_

## Stack

Node.js · TypeScript · Express · PostgreSQL · Prisma · Zod · Vitest · Docker Compose · Ollama
