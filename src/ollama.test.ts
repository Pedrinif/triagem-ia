import { afterEach, describe, expect, it, vi } from "vitest";
import { ClassificadorOllama } from "./ollama.js";

const classificador = new ClassificadorOllama({
  url: "http://ollama-teste:11434",
  modelo: "modelo-teste",
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function fingirOllama(resposta: Response) {
  const fetchFalso = vi.fn().mockResolvedValue(resposta);
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

describe("ClassificadorOllama", () => {
  it("manda o texto com temperature 0 e o schema no campo format", async () => {
    const fetchFalso = fingirOllama(
      Response.json({ message: { content: '{"categoria":"spam"}' } }),
    );

    const r = await classificador.classificar("compre seguidores");

    expect(r).toEqual({ categoria: "spam" });
    const [url, init] = fetchFalso.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://ollama-teste:11434/api/chat");

    const corpo = JSON.parse(init.body as string);
    expect(corpo.model).toBe("modelo-teste");
    expect(corpo.options.temperature).toBe(0);
    expect(corpo.format.properties.categoria.enum).toContain("novo_pedido");
    expect(corpo.messages.at(-1)).toEqual({ role: "user", content: "compre seguidores" });
  });

  it("lança erro se o Ollama responder com status de erro", async () => {
    fingirOllama(new Response("erro", { status: 500 }));
    await expect(classificador.classificar("oi")).rejects.toThrow("HTTP 500");
  });

  it("lança erro se o conteúdo não for JSON", async () => {
    fingirOllama(Response.json({ message: { content: "não sou json" } }));
    await expect(classificador.classificar("oi")).rejects.toThrow();
  });
});
