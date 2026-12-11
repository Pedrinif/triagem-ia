import type { ClassificadorIA } from "./classificador.js";
import { type ResultadoIA, resultadoIASchema } from "./schemas.js";

export type ResultadoTriagem =
  | ({ status: "ok"; tentativas: number } & ResultadoIA)
  | { status: "revisao_humana"; tentativas: number; motivo: string };

const MAX_TENTATIVAS = 2; // a primeira + 1 nova tentativa

// Pede a classificação pra IA e NÃO confia na resposta: valida com Zod.
// Se vier inválida (ou a chamada falhar), tenta de novo 1 vez.
// Se falhar de novo, devolve "revisao_humana": uma pessoa decide.
export async function triar(
  texto: string,
  classificador: ClassificadorIA,
): Promise<ResultadoTriagem> {
  let motivo = "";

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
    try {
      const bruto = await classificador.classificar(texto);
      const validacao = resultadoIASchema.safeParse(bruto);

      if (validacao.success) {
        return { status: "ok", tentativas: tentativa, ...validacao.data };
      }

      motivo =
        "resposta da IA fora do formato: " +
        validacao.error.issues
          .map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`)
          .join("; ");
    } catch (erro) {
      motivo = `falha ao chamar a IA: ${erro instanceof Error ? erro.message : String(erro)}`;
    }
  }

  return { status: "revisao_humana", tentativas: MAX_TENTATIVAS, motivo };
}
