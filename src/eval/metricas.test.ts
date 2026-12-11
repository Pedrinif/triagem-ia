import { describe, expect, it } from "vitest";
import type { ResultadoTriagem } from "../triagem.js";
import { type ItemAvaliado, gerarRelatorio, percentual, resumir } from "./metricas.js";

const ok = (categoria: string, urgencia: string): ResultadoTriagem =>
  ({ status: "ok", tentativas: 1, categoria, urgencia, resposta_sugerida: "x" }) as ResultadoTriagem;

const revisao: ResultadoTriagem = { status: "revisao_humana", tentativas: 2, motivo: "falhou" };

const item = (id: number, categoria: string, urgencia: string, resultado: ResultadoTriagem): ItemAvaliado => ({
  id,
  texto: `mensagem ${id}`,
  categoria,
  urgencia,
  resultado,
});

describe("resumir", () => {
  const itens = [
    item(1, "spam", "baixa", ok("spam", "baixa")), // acerta tudo
    item(2, "orcamento", "baixa", ok("duvida", "baixa")), // erra só a categoria
    item(3, "reclamacao", "alta", ok("reclamacao", "media")), // erra só a urgência
    item(4, "duvida", "baixa", revisao), // a IA falhou
  ] as ItemAvaliado[];

  const resumo = resumir(itens);

  it("conta acertos de categoria, urgência e dos dois", () => {
    expect(resumo.total).toBe(4);
    expect(resumo.categoriaAcertos).toBe(2); // #1 e #3
    expect(resumo.urgenciaAcertos).toBe(2); // #1 e #2
    expect(resumo.ambosAcertos).toBe(1); // só o #1
  });

  it("conta revisao_humana como erro e separa a contagem", () => {
    expect(resumo.revisaoHumana).toBe(1);
    expect(resumo.erros.map((e) => e.id)).toEqual([2, 3, 4]);
  });

  it("monta a matriz de confusão", () => {
    expect(resumo.confusao.orcamento).toEqual({ duvida: 1 });
    expect(resumo.confusao.duvida).toEqual({ revisao_humana: 1 });
    expect(resumo.confusao.spam).toEqual({ spam: 1 });
  });

  it("calcula o acerto por categoria", () => {
    expect(resumo.porCategoria.spam).toEqual({ total: 1, acertos: 1 });
    expect(resumo.porCategoria.orcamento).toEqual({ total: 1, acertos: 0 });
  });
});

describe("percentual", () => {
  it("arredonda e evita divisão por zero", () => {
    expect(percentual(44, 50)).toBe("88%");
    expect(percentual(1, 3)).toBe("33%");
    expect(percentual(0, 0)).toBe("0%");
  });
});

describe("gerarRelatorio", () => {
  it("traz a frase de acerto e lista os erros", () => {
    const resumo = resumir([item(1, "spam", "baixa", ok("duvida", "baixa"))]);
    const texto = gerarRelatorio(resumo, { modelo: "m", data: "2026-12-11", duracaoSegundos: 10 });

    expect(texto).toContain("acertou 0 de 1");
    expect(texto).toContain("**#1**");
    expect(texto).toContain("`spam/baixa` → obtido: `duvida/baixa`");
  });
});
