import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { EXEMPLOS } from "./prompt.js";
import { resultadoIASchema } from "./schemas.js";

// Normaliza pra comparar sem se importar com maiúsculas, acentos e espaços.
const normalizar = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

describe("exemplos do prompt", () => {
  it("todos respeitam o schema (categoria, urgência e resposta válidas)", () => {
    for (const e of EXEMPLOS) {
      const { texto: _texto, ...resposta } = e;
      expect(resultadoIASchema.safeParse(resposta).success, e.texto).toBe(true);
    }
  });

  it("nenhum exemplo é uma mensagem do gabarito (nada de decorar a prova)", async () => {
    const gabarito = JSON.parse(await readFile("eval/mensagens.json", "utf-8")) as Array<{
      texto: string;
    }>;
    const textosDoGabarito = new Set(gabarito.map((m) => normalizar(m.texto)));

    for (const e of EXEMPLOS) {
      expect(textosDoGabarito.has(normalizar(e.texto)), e.texto).toBe(false);
    }
  });

  it("cobre as 6 categorias", () => {
    const categorias = new Set(EXEMPLOS.map((e) => e.categoria));
    expect(categorias.size).toBe(6);
  });
});
