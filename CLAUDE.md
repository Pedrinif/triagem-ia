# Triagem de Atendimento com IA — Repo 1 do portfólio

## Sobre o usuário e como ensinar
- Desenvolvedor júnior montando portfólio no GitHub. Aprende em casa: **explicar em português, de forma didática**, com analogias simples, um passo de cada vez.
- Ele quer **aprender, não só receber pronto**: explicar o porquê de cada decisão, deixar ele digitar/rodar os comandos e fazer checkpoints ("explique com suas palavras").
- Já concluiu a Fase 0 de Docker (imagem, container, volume, Dockerfile, cache de camadas, Compose, rede por nome de serviço, healthcheck). Resumo em `~/Documents/Projetos/estudos-docker/aula-fase-0-docker.txt`.
- Gosta de controle sobre o espaço em disco: avisar antes de baixar coisas grandes (modelos do Ollama, imagens) e nunca usar `docker volume prune` às cegas (há volumes de outros projetos dele).

## Regras do projeto
- **Tudo gratuito.** Nada de API paga.
- Nem complexo demais, nem simples demais: **um conceito central bem feito e bem provado no README**.
- Origem: vídeo "3 Projetos Que Eu Gostaria de Ver no GitHub de um Júnior" (Loid Padre), projeto 1.

## O projeto
API que recebe mensagens de clientes e usa IA pra fazer a triagem, devolvendo JSON estruturado:
`{ categoria, urgencia, resposta_sugerida }` (ex.: categorias orcamento | reclamacao | status_pedido | duvida | spam; urgência baixa | media | alta).

**Fazer:**
- `POST /mensagens` → chama o LLM pedindo saída em JSON.
- Validar a resposta com **Zod**. Se vier inválida, tenta de novo 1 vez; se falhar de novo, marca como `revisao_humana`.
- Salvar mensagem + resultado no Postgres.
- **Diferencial:** um arquivo com ~50 mensagens rotuladas à mão pelo usuário + `npm run eval` que imprime a acurácia ("acertou 44 de 50 (88%)") e lista os erros. Resultado no README.
- Extra (se der tempo): interface `ClassificadorIA` com duas implementações (Ollama e Gemini no nível grátis), escolhida pelo `.env`, e comparar as duas no eval.

**Deixar de fora:** WhatsApp/Telegram, painel bonito, fila, microserviços.

## Stack
Node + TypeScript + Express (ou Fastify) + PostgreSQL + Prisma + Zod + Vitest.
**IA grátis: Ollama rodando local** (modelos pequenos, ex.: `llama3.2` ou `qwen2.5`), com formato JSON forçado.
Docker Compose com 3 serviços: api + db (postgres:17-alpine com volume) + ollama (com volume pros modelos).
`.env` fora do Git, `.env.example` no Git.

## Ordem sugerida
1. Definir as categorias e escrever as ~50 mensagens de teste rotuladas (antes do código).
2. Esqueleto: git init, TypeScript, Express, Compose (api + db + ollama), `.env.example`, `.gitignore`, README esqueleto.
3. Chamada ao LLM com JSON + validação Zod + retry + `revisao_humana`.
4. Persistência com Prisma.
5. Script de avaliação (`npm run eval`) e tabela de resultados no README.
6. README final: problema, como rodar (`docker compose up`), resultados do eval, o que aprendi, seção "Como eu rodaria isso na AWS" (só teoria, com diagrama).

## Roteiro geral (contexto)
- Repo 1: este. Repo 2: estoque com vendas simultâneas (transações/concorrência). Depois: vitrine pública do SeuValet (projeto privado dele, só documentação, sem código). AWS: só estudo teórico.
- Cada projeto tem pasta e repositório próprios em `~/Documents/Projetos/`.
