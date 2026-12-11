import { defineConfig } from "prisma/config";

// Configuração do Prisma (a partir da versão 7 a URL do banco fica aqui).
// Rodando no seu Mac, o banco é acessado pela porta 5433.
// Dentro do Docker, a variável DATABASE_URL vem do compose.yaml.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    url: process.env.DATABASE_URL ?? "postgresql://placeholder:placeholder@localhost:5433/placeholder",
  },
});
