import { describe, expect, it } from "vitest";
import type { ClassificadorIA } from "./classificador.js";
import { triar } from "./triagem.js";

const valida = {
  categoria: "status_pedido",
  urgencia: "alta",
  resposta_sugerida: "Vamos verificar a liberação do seu motorista agora.",
};

// Um "classificador falso": devolve (ou lança) o que a gente mandar,
// na ordem. Assim testamos a lógica sem precisar de IA de verdade.
function falso(...respostas: Array<unknown | Error>) {
  let chamadas = 0;
  const classificador: ClassificadorIA = {
    async classificar() {
      const r = respostas[chamadas++];
      if (r instanceof Error) throw r;
      return r;
    },
  };
  return { classificador, chamadas: () => chamadas };
}

describe("triar", () => {
  it("devolve ok na primeira tentativa quando a IA responde certo", async () => {
    const { classificador, chamadas } = falso(valida);
    const r = await triar("meu caminhão já pode entrar?", classificador);

    expect(r).toEqual({ status: "ok", tentativas: 1, ...valida });
    expect(chamadas()).toBe(1);
  });

  it("tenta de novo 1 vez se a primeira resposta for inválida", async () => {
    const { classificador, chamadas } = falso({ categoria: "pedido_novo" }, valida);
    const r = await triar("oi", classificador);

    expect(r).toMatchObject({ status: "ok", tentativas: 2 });
    expect(chamadas()).toBe(2);
  });

  it("marca revisao_humana se as duas respostas forem inválidas", async () => {
    const { classificador, chamadas } = falso({ lixo: true }, "isso não é um objeto");
    const r = await triar("oi", classificador);

    expect(r.status).toBe("revisao_humana");
    expect(r.tentativas).toBe(2);
    expect(chamadas()).toBe(2); // nunca tenta uma terceira vez
  });

  it("trata falha na chamada (ex.: Ollama fora do ar) como tentativa perdida", async () => {
    const { classificador } = falso(new Error("conexão recusada"), valida);
    const r = await triar("oi", classificador);

    expect(r).toMatchObject({ status: "ok", tentativas: 2 });
  });

  it("explica o motivo quando vai pra revisao_humana", async () => {
    const { classificador } = falso(new Error("timeout"), new Error("timeout"));
    const r = await triar("oi", classificador);

    expect(r).toMatchObject({ status: "revisao_humana" });
    expect("motivo" in r && r.motivo).toContain("timeout");
  });

  it("recusa urgência fora da lista", async () => {
    const { classificador } = falso(
      { ...valida, urgencia: "urgentissima" },
      { ...valida, urgencia: "urgentissima" },
    );
    const r = await triar("oi", classificador);

    expect(r.status).toBe("revisao_humana");
  });
});
