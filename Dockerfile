# Imagem da API. As camadas são ordenadas pra aproveitar o cache do Docker:
# o que muda pouco (dependências) vem antes do que muda muito (código).
FROM node:22-alpine

WORKDIR /app

# 1) Só os arquivos de dependências: esta camada só refaz se eles mudarem.
COPY package.json package-lock.json ./
RUN npm ci

# 2) O código. Mudar o código não refaz o npm ci.
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]
