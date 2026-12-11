import path from "node:path";
import express from "express";
import type { ClassificadorIA } from "./classificador.js";
import type { RepositorioMensagens } from "./repositorio.js";
import { corpoMensagemSchema } from "./schemas.js";
import { triar } from "./triagem.js";

type Dependencias = {
  classificador: ClassificadorIA;
  repositorio: RepositorioMensagens;
};

// Cria o app sem ligar o servidor. Separar "criar" de "ligar" deixa
// o app fácil de testar (os testes ligam numa porta aleatória).
// A IA e o banco entram "de fora" (injeção de dependência): em produção
// são o Ollama e o Postgres, nos testes são falsos que a gente controla.
export function criarApp({ classificador, repositorio }: Dependencias) {
  const app = express();
  app.use(express.json());

  // Página de teste (public/index.html), servida na raiz. O caminho parte da
  // pasta onde o processo roda: a raiz do projeto, e /app dentro do Docker.
  app.use(express.static(path.resolve("public")));

  // Rota de saúde: o Docker usa pra saber se a API está viva.
  app.get("/saude", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/mensagens", async (req, res) => {
    const corpo = corpoMensagemSchema.safeParse(req.body);
    if (!corpo.success) {
      res.status(400).json({
        erro: 'Envie um JSON no formato { "texto": "..." } com até 2000 caracteres.',
      });
      return;
    }

    const resultado = await triar(corpo.data.texto, classificador);
    const salva = await repositorio.salvar(corpo.data.texto, resultado);

    res.status(201).json({
      id: salva.id,
      criadoEm: salva.criadoEm,
      texto: corpo.data.texto,
      ...resultado,
    });
  });

  // Lista as últimas mensagens salvas (mais novas primeiro).
  app.get("/mensagens", async (req, res) => {
    const pedido = Number(req.query.limite ?? 20);
    const limite = Number.isInteger(pedido) ? Math.min(Math.max(pedido, 1), 100) : 20;
    res.json(await repositorio.listar(limite));
  });

  // Rede de segurança: qualquer erro inesperado (ex.: banco fora do ar)
  // vira um 500 em JSON, sem vazar detalhes internos pro cliente.
  app.use((erro: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(erro);
    res.status(500).json({ erro: "Erro interno ao processar a mensagem." });
  });

  return app;
}
