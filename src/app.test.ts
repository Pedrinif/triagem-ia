import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { criarApp } from "./app.js";
import type { ClassificadorIA } from "./classificador.js";
import type { MensagemSalva, RepositorioMensagens } from "./repositorio.js";
import type { ResultadoTriagem } from "./triagem.js";

const respostaFalsa = {
  categoria: "orcamento",
  urgencia: "baixa",
  resposta_sugerida: "Olá! Já vamos te passar os valores.",
};

// IA falsa: sempre devolve a mesma resposta (ou a que o teste mandar).
let proximaResposta: unknown = respostaFalsa;
const classificadorFalso: ClassificadorIA = {
  async classificar() {
    return proximaResposta;
  },
};

// Banco falso: guarda numa lista em memória, sem Postgres.
let guardadas: MensagemSalva[] = [];
const repositorioFalso: RepositorioMensagens = {
  async salvar(texto: string, resultado: ResultadoTriagem) {
    const salva: MensagemSalva = {
      id: guardadas.length + 1,
      texto,
      status: resultado.status,
      categoria: resultado.status === "ok" ? resultado.categoria : null,
      urgencia: resultado.status === "ok" ? resultado.urgencia : null,
      respostaSugerida: resultado.status === "ok" ? resultado.resposta_sugerida : null,
      motivoRevisao: resultado.status === "revisao_humana" ? resultado.motivo : null,
      tentativas: resultado.tentativas,
      criadoEm: new Date("2026-12-11T12:00:00Z"),
    };
    guardadas.push(salva);
    return salva;
  },
  async listar(limite: number) {
    return guardadas.slice(-limite).reverse();
  },
};

describe("API", () => {
  let servidor: ReturnType<ReturnType<typeof criarApp>["listen"]>;
  let url: string;

  beforeAll(async () => {
    servidor = criarApp({
      classificador: classificadorFalso,
      repositorio: repositorioFalso,
    }).listen(0); // porta 0 = o sistema escolhe uma livre
    await new Promise((ok) => servidor.once("listening", ok));
    url = `http://localhost:${(servidor.address() as AddressInfo).port}`;
  });

  beforeEach(() => {
    guardadas = [];
    proximaResposta = respostaFalsa;
  });

  afterAll(() => {
    servidor.close();
  });

  const enviar = (corpo: unknown) =>
    fetch(`${url}/mensagens`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });

  it("GET / serve a página de teste", async () => {
    const resposta = await fetch(`${url}/`);
    expect(resposta.status).toBe(200);
    expect(resposta.headers.get("content-type")).toContain("text/html");
    expect(await resposta.text()).toContain("Triagem de mensagens de clientes");
  });

  it("GET /saude responde status ok", async () => {
    const resposta = await fetch(`${url}/saude`);
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ status: "ok" });
  });

  it("POST /mensagens devolve a triagem e salva no banco", async () => {
    const resposta = await enviar({ texto: "quanto tá o palete de lata?" });

    expect(resposta.status).toBe(201);
    expect(await resposta.json()).toEqual({
      id: 1,
      criadoEm: "2026-12-11T12:00:00.000Z",
      texto: "quanto tá o palete de lata?",
      status: "ok",
      tentativas: 1,
      ...respostaFalsa,
    });
    expect(guardadas).toHaveLength(1);
    expect(guardadas[0]).toMatchObject({ status: "ok", categoria: "orcamento" });
  });

  it("salva como revisao_humana quando a IA falha duas vezes", async () => {
    proximaResposta = { lixo: true };
    const resposta = await enviar({ texto: "oi" });

    expect(resposta.status).toBe(201);
    expect(await resposta.json()).toMatchObject({ status: "revisao_humana", tentativas: 2 });
    expect(guardadas[0]).toMatchObject({
      status: "revisao_humana",
      categoria: null,
      urgencia: null,
    });
    expect(guardadas[0]?.motivoRevisao).toContain("fora do formato");
  });

  it("POST /mensagens recusa texto vazio com 400 e não salva", async () => {
    const resposta = await enviar({ texto: "   " });
    expect(resposta.status).toBe(400);
    expect(guardadas).toHaveLength(0);
  });

  it("POST /mensagens recusa corpo sem o campo texto com 400", async () => {
    const resposta = await enviar({ mensagem: "oi" });
    expect(resposta.status).toBe(400);
  });

  it("GET /mensagens lista as mais novas primeiro", async () => {
    await enviar({ texto: "primeira" });
    await enviar({ texto: "segunda" });

    const resposta = await fetch(`${url}/mensagens`);
    const lista = (await resposta.json()) as Array<{ texto: string }>;

    expect(resposta.status).toBe(200);
    expect(lista.map((m) => m.texto)).toEqual(["segunda", "primeira"]);
  });
});
