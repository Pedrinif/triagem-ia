// npm run eval
// Roda cada mensagem do gabarito (eval/mensagens.json) na IA, compara com
// o rótulo que VOCÊ escreveu e imprime a acurácia. Não usa o banco.
//
// Opções:
//   --limite=N   roda só as N primeiras (bom pra testar rápido)
import { readFile, writeFile } from "node:fs/promises";
import { z } from "zod";
import { ClassificadorOllama } from "../ollama.js";
import { CATEGORIAS, URGENCIAS } from "../schemas.js";
import { triar } from "../triagem.js";
import { type ItemAvaliado, categoriaObtida, gerarRelatorio, resumir, urgenciaObtida } from "./metricas.js";

const gabaritoSchema = z.array(
  z.object({
    id: z.number().int(),
    texto: z.string().min(1),
    categoria: z.enum(CATEGORIAS),
    urgencia: z.enum(URGENCIAS),
  }),
);

const modelo = process.env.OLLAMA_MODEL ?? "llama3.2";
const classificador = new ClassificadorOllama({
  url: process.env.OLLAMA_URL ?? "http://localhost:11434",
  modelo,
});

const argLimite = process.argv.find((a) => a.startsWith("--limite="));
const limite = argLimite ? Number(argLimite.split("=")[1]) : undefined;

const gabaritoBruto = JSON.parse(await readFile("eval/mensagens.json", "utf-8"));
// Se algum rótulo do gabarito estiver errado de digitação, falha aqui, antes de gastar tempo.
const gabarito = gabaritoSchema.parse(gabaritoBruto).slice(0, limite);

console.error(`Rodando ${gabarito.length} mensagens com o modelo ${modelo}...`);
const inicio = Date.now();
const itens: ItemAvaliado[] = [];

for (const [indice, mensagem] of gabarito.entries()) {
  const resultado = await triar(mensagem.texto, classificador);
  const item: ItemAvaliado = { ...mensagem, resultado };
  itens.push(item);

  const acertou =
    categoriaObtida(item) === item.categoria && urgenciaObtida(item) === item.urgencia;
  console.error(
    `[${indice + 1}/${gabarito.length}] #${item.id} ${acertou ? "ok  " : "ERRO"} ` +
      `esperado ${item.categoria}/${item.urgencia} -> ${categoriaObtida(item)}/${urgenciaObtida(item)}`,
  );
}

const resumo = resumir(itens);
const relatorio = gerarRelatorio(resumo, {
  modelo,
  data: new Date().toISOString().slice(0, 10),
  duracaoSegundos: (Date.now() - inicio) / 1000,
});

console.log(`\n${relatorio}`);

// Só grava os arquivos quando roda o gabarito inteiro, pra um teste
// rápido com --limite não sobrescrever o resultado oficial.
if (limite === undefined) {
  await writeFile("eval/RESULTADOS.md", relatorio);
  await writeFile(
    "eval/resultado.json",
    JSON.stringify({ modelo, resumo: { ...resumo, erros: undefined }, itens }, null, 2),
  );
  console.error("Salvo em eval/RESULTADOS.md e eval/resultado.json");
}
