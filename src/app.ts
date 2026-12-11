import express from "express";

// Cria o app sem ligar o servidor. Separar "criar" de "ligar" deixa
// o app fácil de testar (os testes ligam numa porta aleatória).
export function criarApp() {
  const app = express();
  app.use(express.json());

  // Rota de saúde: o Docker usa pra saber se a API está viva.
  app.get("/saude", (_req, res) => {
    res.json({ status: "ok" });
  });

  return app;
}
