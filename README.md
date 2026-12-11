# Triagem de atendimento com IA

API que recebe a mensagem de um cliente, usa uma IA **local e gratuita** (Ollama) para fazer a triagem e devolve um JSON estruturado:

```json
{
  "categoria": "reclamacao",
  "urgencia": "alta",
  "resposta_sugerida": "Sentimos muito pela demora. Vamos verificar a liberação do seu motorista agora."
}
```

O ponto central do projeto é **medir o quanto a IA acerta**: 50 mensagens rotuladas à mão e um `npm run eval` que mostra a acurácia e lista cada erro.

> **Projeto fictício.** A "UltraBebidas" é uma distribuidora inventada para este exemplo, sem ligação com nenhuma empresa ou marca real.

## O problema

A UltraBebidas vende bebidas por palete para empresas (mercados, bares, revendedores). Ela não entrega: o cliente manda o próprio caminhão e o motorista é liberado duas vezes, na **entrada** (quando o pátio está livre) e na **saída** (depois que o pix, o TED ou o dinheiro caem).

Todo o contato chega por mensagem. A equipe precisa separar rápido "qual a chave do pix?" de "meu motorista está parado no portão há 3 horas". Sem triagem, a ordem de atendimento é a ordem de chegada.

## Como funciona

```mermaid
flowchart TD
    A[POST /mensagens] --> B{Corpo válido?}
    B -- não --> X[400]
    B -- sim --> C[Pede a classificação ao Ollama<br/>com JSON Schema forçado]
    C --> D{Resposta passa<br/>no Zod?}
    D -- sim --> F[Salva no Postgres<br/>status ok]
    D -- "não, 1ª vez" --> C
    D -- "não, 2ª vez" --> G[Salva no Postgres<br/>status revisao_humana + motivo]
    F --> H[201 com o resultado]
    G --> H
```

- **A IA não é confiável, então a resposta é sempre validada.** O Ollama recebe o schema do JSON e só gera texto nesse formato, mas mesmo assim a resposta passa pelo Zod antes de ser usada. O mesmo schema Zod gera o JSON Schema enviado ao Ollama, então existe uma fonte de verdade só.
- **Uma segunda chance.** Se a resposta vier inválida (ou o Ollama falhar), a API tenta mais uma vez.
- **Plano B: `revisao_humana`.** Se falhar de novo, a mensagem é salva com o motivo da falha e uma pessoa decide. Nada se perde.
- **IA e banco entram por interface** (`ClassificadorIA` e `RepositorioMensagens`). Por isso os testes usam versões falsas e rodam em milissegundos, e trocar o Ollama por outra IA não mexe no resto do código.

### Endpoints

| método | rota | o que faz |
|---|---|---|
| `POST` | `/mensagens` | classifica, salva e devolve `{ id, texto, status, categoria, urgencia, resposta_sugerida, tentativas }` |
| `GET` | `/mensagens?limite=20` | lista as últimas mensagens salvas (máximo 100) |
| `GET` | `/saude` | usada pelo Docker para saber se a API está viva |

Categorias: `novo_pedido`, `orcamento`, `status_pedido`, `reclamacao`, `duvida`, `spam`. Urgência: `baixa`, `media`, `alta`. As regras de cada uma, com os casos de borda, estão em [`eval/categorias.md`](eval/categorias.md).

## Como rodar

```bash
cp .env.example .env      # ajuste a senha do banco
docker compose up --build
```

Na primeira vez, baixe o modelo de IA dentro do container do Ollama (cerca de 2 GB, fica salvo num volume):

```bash
docker compose exec ollama ollama pull llama3.2
```

Abra **http://localhost:3000** para testar numa página simples: escreva uma mensagem, clique em Classificar e veja a categoria, a urgência e a resposta sugerida. Ela também lista as últimas mensagens salvas no banco.

![Página de teste](docs/pagina-de-teste.jpg)

Ou teste direto a API:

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

O relatório completo sai em [`eval/RESULTADOS.md`](eval/RESULTADOS.md). Os testes automáticos rodam com `npm test`.

**Requisitos:** Docker e cerca de 9 GB livres (a imagem do Ollama tem 6 GB e o modelo 2 GB). No Mac o Ollama dentro do Docker usa só a CPU: cada mensagem leva de 2 a 3 segundos.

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
- De uma versão para outra a diferença é de 1 ou 2 mensagens em 50. Isso sugere que o llama3.2 chegou ao limite do que o prompt consegue, mas 50 mensagens não bastam para afirmar.

**Limites desta medição:** eu ajustei o prompt olhando os mesmos 50 casos usados para medir, então os números tendem a ser otimistas para mensagens novas. Os exemplos do prompt são inventados à parte, e um teste automático (`src/prompt.test.ts`) garante que nenhum é cópia do gabarito.

## O que aprendi

- **Formato correto não quer dizer resposta correta.** Com o schema forçado, 0 das 50 respostas vieram inválidas, e mesmo assim só metade acertou categoria e urgência. Validar o formato e medir o conteúdo são problemas separados.
- **Um número só engana.** Os 100% de `reclamacao` escondiam uma categoria que absorvia o resto. Foi a matriz de confusão que mostrou isso.
- **O gabarito faz parte do produto.** Rotulei três mensagens de um jeito que contradizia as minhas próprias regras (#27, #40 e #43). Corrigi os rótulos e escrevi os casos de borda em `categorias.md`: regra e rótulo precisam concordar, senão o eval mede o rótulo errado.
- **Parece haver um teto de prompt em modelo pequeno.** Depois da v2, cada ajuste consertava alguns casos e quebrava outros, dentro de 1 ou 2 mensagens. Continuar mexendo olhando os mesmos 50 casos é decorar a prova. O próximo passo certo seria separar um conjunto de validação que eu nunca olho durante os ajustes.
- **Interface antes de implementação.** `ClassificadorIA` e `RepositorioMensagens` deixaram testar a lógica de retry sem IA nem banco de verdade: 24 testes rodam em menos de meio segundo.
- **Docker no Mac custa memória.** A imagem do Ollama tem 6 GB, e a VM do Docker chegou a reservar 8 GB dos 16 GB da máquina. Sem GPU, a IA roda só na CPU.

## Como eu rodaria isso na AWS

Só teoria: nada disso foi implantado.

```mermaid
flowchart LR
    U[Cliente] --> ALB[Application Load Balancer]
    subgraph VPC
        subgraph Publicas[Subnets públicas]
            ALB
        end
        subgraph Privadas[Subnets privadas]
            API[API<br/>ECS Fargate]
            IA[IA: Ollama em EC2 com GPU]
            DB[(RDS PostgreSQL)]
        end
    end
    ALB --> API
    API --> IA
    API --> DB
    ECR[(ECR<br/>imagem da API)] -.-> API
    SM[Secrets Manager] -.-> API
    API -.-> CW[CloudWatch Logs e alarmes]
```

| peça local | peça na AWS | por quê |
|---|---|---|
| container `api` | **ECS Fargate** com a imagem no **ECR**, atrás de um **Application Load Balancer** | sem servidor para cuidar; a rota `/saude` serve de health check |
| container `db` | **RDS for PostgreSQL**, em subnet privada | backups e atualizações gerenciados; as migrations do Prisma continuam rodando ao subir a API |
| container `ollama` | **EC2 com GPU**, ou **Amazon Bedrock** | o Fargate não oferece GPU, e um modelo grande em CPU é lento |
| `.env` | **Secrets Manager** (ou SSM Parameter Store) | senha do banco fora do código e fora da imagem |
| logs do `docker compose` | **CloudWatch** | logs centralizados e alarme para o volume de `revisao_humana` |
| `npm run eval` | etapa do **GitHub Actions** antes do deploy | se a acurácia cair abaixo de um mínimo, o deploy para |

**A decisão que mais pesa é onde roda a IA.** Uma instância com GPU ligada 24 horas é cara para um volume pequeno de mensagens. O Bedrock cobra por uso, e como a API já depende da interface `ClassificadorIA`, trocar o Ollama por ele seria escrever uma classe nova, sem mexer no resto. O eval diria se a troca melhorou ou piorou a acurácia.

**Rede:** só o load balancer fica em subnet pública. API, banco e IA ficam em subnets privadas, e os security groups liberam apenas o caminho `ALB → API → banco/IA`.

**Se o volume crescer**, o próximo passo seria uma fila (SQS) entre a API e a IA, para que um pico de mensagens não derrube a resposta. Ficou fora deste projeto de propósito.

## Estrutura do projeto

```text
src/
  app.ts                rotas da API
  triagem.ts            valida, tenta de novo e decide revisao_humana
  ollama.ts             cliente do Ollama (JSON Schema + exemplos)
  prompt.ts             regras e exemplos que a IA recebe
  schemas.ts            contrato Zod (categorias, urgências, resposta)
  repositorio*.ts       interface e implementação com Prisma
  eval/                 cálculo de métricas e execução do eval
public/                 página de teste (um HTML, servido em /)
prisma/                 schema e migrations
eval/                   gabarito, regras, relatório e histórico dos prompts
compose.yaml            api + db (postgres:17-alpine) + ollama, com volumes
```

## Limitações e próximos passos

- Sem autenticação nem limite de requisições: é um exemplo, não um serviço pronto para produção.
- O modelo é pequeno (3B). Outro modelo ou uma segunda implementação (por exemplo o Gemini no nível grátis) poderia ser comparada com o mesmo eval.
- O conjunto de 50 mensagens é pequeno: cada mensagem vale 2 pontos percentuais.
- Ficaram de fora, de propósito: WhatsApp ou Telegram, painel, fila e microserviços.

## Stack

Node.js · TypeScript · Express · PostgreSQL · Prisma · Zod · Vitest · Docker Compose · Ollama
