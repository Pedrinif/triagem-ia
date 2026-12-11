import { criarApp } from "./app.js";
import { ClassificadorOllama } from "./ollama.js";
import { RepositorioPrisma } from "./repositorio-prisma.js";

const porta = Number(process.env.PORT ?? 3000);

const urlDoBanco = process.env.DATABASE_URL;
if (!urlDoBanco) {
  throw new Error("Defina a variável DATABASE_URL (veja o .env.example).");
}

const classificador = new ClassificadorOllama({
  url: process.env.OLLAMA_URL ?? "http://localhost:11434",
  modelo: process.env.OLLAMA_MODEL ?? "llama3.2",
});

const repositorio = new RepositorioPrisma(urlDoBanco);

criarApp({ classificador, repositorio }).listen(porta, () => {
  console.log(`API no ar em http://localhost:${porta}`);
});
