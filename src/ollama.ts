import { z } from "zod";
import type { ClassificadorIA } from "./classificador.js";
import { EXEMPLOS, PROMPT_SISTEMA } from "./prompt.js";
import { resultadoIASchema } from "./schemas.js";

// O Ollama aceita um "JSON Schema" no campo `format` e então só consegue
// gerar texto que obedece àquele formato. Geramos o schema a partir do
// MESMO Zod que usamos pra validar: uma fonte de verdade só.
const { $schema: _ignorado, ...formatoJson } = z.toJSONSchema(resultadoIASchema);

type Opcoes = {
  url: string;
  modelo: string;
  timeoutMs?: number;
};

export class ClassificadorOllama implements ClassificadorIA {
  constructor(private readonly opcoes: Opcoes) {}

  async classificar(texto: string): Promise<unknown> {
    const resposta = await fetch(`${this.opcoes.url}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.opcoes.modelo,
        stream: false,
        format: formatoJson,
        // temperature 0 = a IA escolhe sempre a opção mais provável.
        // Menos "criatividade", mais consistência (bom pra classificar).
        // num_ctx: tamanho da "memória de curto prazo". O prompt com os
        // exemplos passa de 2 mil tokens, então damos folga.
        options: { temperature: 0, num_ctx: 6144 },
        messages: [
          { role: "system", content: PROMPT_SISTEMA },
          // Few-shot: cada exemplo vira um par "cliente disse / IA respondeu".
          ...EXEMPLOS.flatMap(({ texto: exemplo, ...resposta }) => [
            { role: "user", content: exemplo },
            { role: "assistant", content: JSON.stringify(resposta) },
          ]),
          { role: "user", content: texto },
        ],
      }),
      signal: AbortSignal.timeout(this.opcoes.timeoutMs ?? 60_000),
    });

    if (!resposta.ok) {
      throw new Error(`Ollama respondeu HTTP ${resposta.status}`);
    }

    const dados = (await resposta.json()) as { message?: { content?: string } };
    // Se o texto não for JSON, o JSON.parse lança um erro, e a função
    // `triar` trata isso como uma tentativa que falhou.
    return JSON.parse(dados.message?.content ?? "");
  }
}
