# Imagem da API. As camadas são ordenadas pra aproveitar o cache do Docker:
# o que muda pouco (dependências) vem antes do que muda muito (código).
FROM node:22-alpine

WORKDIR /app

# 1) Só os arquivos de dependências: esta camada só refaz se eles mudarem.
COPY package.json package-lock.json ./
RUN npm ci

# 2) O desenho do banco. Gera o cliente do Prisma (os tipos TypeScript).
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npx prisma generate

# 3) O código. Mudar o código não refaz as camadas de cima.
COPY tsconfig.json ./
COPY src ./src
COPY public ./public
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

# Ao subir, aplica as migrations pendentes e só então liga a API.
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]
