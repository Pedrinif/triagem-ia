import { CATEGORIAS } from "../schemas.js";
import type { ResultadoTriagem } from "../triagem.js";

// Uma mensagem do gabarito (rotulada à mão) + o que a IA respondeu.
export type ItemAvaliado = {
  id: number;
  texto: string;
  categoria: string; // gabarito
  urgencia: string; // gabarito
  resultado: ResultadoTriagem;
};

export type Resumo = {
  total: number;
  categoriaAcertos: number;
  urgenciaAcertos: number;
  ambosAcertos: number;
  revisaoHumana: number;
  porCategoria: Record<string, { total: number; acertos: number }>;
  // confusao[esperada][obtida] = quantas vezes. "obtida" pode ser "revisao_humana".
  confusao: Record<string, Record<string, number>>;
  erros: ItemAvaliado[];
};

export const categoriaObtida = (i: ItemAvaliado) =>
  i.resultado.status === "ok" ? i.resultado.categoria : "revisao_humana";

export const urgenciaObtida = (i: ItemAvaliado) =>
  i.resultado.status === "ok" ? i.resultado.urgencia : "revisao_humana";

// Conta os acertos. Quando a IA falhou (revisao_humana), conta como erro:
// o sistema não conseguiu classificar sozinho.
export function resumir(itens: ItemAvaliado[]): Resumo {
  const porCategoria: Resumo["porCategoria"] = {};
  const confusao: Resumo["confusao"] = {};
  for (const c of CATEGORIAS) {
    porCategoria[c] = { total: 0, acertos: 0 };
    confusao[c] = {};
  }

  let categoriaAcertos = 0;
  let urgenciaAcertos = 0;
  let ambosAcertos = 0;
  let revisaoHumana = 0;
  const erros: ItemAvaliado[] = [];

  for (const item of itens) {
    const catOk = categoriaObtida(item) === item.categoria;
    const urgOk = urgenciaObtida(item) === item.urgencia;

    if (item.resultado.status === "revisao_humana") revisaoHumana++;
    if (catOk) categoriaAcertos++;
    if (urgOk) urgenciaAcertos++;
    if (catOk && urgOk) ambosAcertos++;
    else erros.push(item);

    const linha = (porCategoria[item.categoria] ??= { total: 0, acertos: 0 });
    linha.total++;
    if (catOk) linha.acertos++;

    const obtida = categoriaObtida(item);
    const matriz = (confusao[item.categoria] ??= {});
    matriz[obtida] = (matriz[obtida] ?? 0) + 1;
  }

  return {
    total: itens.length,
    categoriaAcertos,
    urgenciaAcertos,
    ambosAcertos,
    revisaoHumana,
    porCategoria,
    confusao,
    erros,
  };
}

export const percentual = (acertos: number, total: number) =>
  total === 0 ? "0%" : `${Math.round((acertos / total) * 100)}%`;

export type Meta = { modelo: string; data: string; duracaoSegundos: number };

// Monta o relatório em Markdown. O mesmo texto é impresso no terminal
// e salvo em eval/RESULTADOS.md (pra colar no README).
export function gerarRelatorio(resumo: Resumo, meta: Meta): string {
  const { total } = resumo;
  const linhas: string[] = [];

  linhas.push("# Resultado do eval", "");
  linhas.push(
    `Modelo: \`${meta.modelo}\` · ${meta.data} · ${meta.duracaoSegundos.toFixed(0)} s para ${total} mensagens`,
    "",
  );

  linhas.push("| métrica | acertos | % |", "|---|---|---|");
  linhas.push(
    `| categoria | acertou ${resumo.categoriaAcertos} de ${total} | ${percentual(resumo.categoriaAcertos, total)} |`,
    `| urgência | acertou ${resumo.urgenciaAcertos} de ${total} | ${percentual(resumo.urgenciaAcertos, total)} |`,
    `| categoria **e** urgência | acertou ${resumo.ambosAcertos} de ${total} | ${percentual(resumo.ambosAcertos, total)} |`,
    "",
    `Mensagens que caíram em \`revisao_humana\` (a IA falhou duas vezes): **${resumo.revisaoHumana}**`,
    "",
  );

  linhas.push("## Acerto de categoria, por categoria", "");
  linhas.push("| categoria | acertos | % |", "|---|---|---|");
  for (const [cat, v] of Object.entries(resumo.porCategoria)) {
    if (v.total === 0) continue;
    linhas.push(`| ${cat} | ${v.acertos} de ${v.total} | ${percentual(v.acertos, v.total)} |`);
  }
  linhas.push("");

  const colunas = [...CATEGORIAS, "revisao_humana"];
  linhas.push("## Matriz de confusão", "");
  linhas.push("Linhas = categoria do gabarito. Colunas = o que a IA respondeu.", "");
  linhas.push(`| esperada \\ obtida | ${colunas.join(" | ")} |`, `|---|${colunas.map(() => "---").join("|")}|`);
  for (const esperada of CATEGORIAS) {
    const celulas = colunas.map((c) => String(resumo.confusao[esperada]?.[c] ?? 0));
    linhas.push(`| **${esperada}** | ${celulas.join(" | ")} |`);
  }
  linhas.push("");

  linhas.push(`## Erros (${resumo.erros.length})`, "");
  if (resumo.erros.length === 0) {
    linhas.push("Nenhum erro.");
  }
  for (const e of resumo.erros) {
    const obtido = `${categoriaObtida(e)}/${urgenciaObtida(e)}`;
    linhas.push(
      `- **#${e.id}** "${e.texto}"`,
      `  - esperado: \`${e.categoria}/${e.urgencia}\` → obtido: \`${obtido}\``,
    );
  }
  linhas.push("");

  return linhas.join("\n");
}
