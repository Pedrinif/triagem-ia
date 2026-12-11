import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";
import type { MensagemSalva, RepositorioMensagens } from "./repositorio.js";
import type { ResultadoTriagem } from "./triagem.js";

export class RepositorioPrisma implements RepositorioMensagens {
  private readonly prisma: PrismaClient;

  constructor(urlDoBanco: string) {
    this.prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: urlDoBanco }) });
  }

  async salvar(texto: string, resultado: ResultadoTriagem): Promise<MensagemSalva> {
    // Se a IA acertou, guardamos categoria, urgência e resposta.
    // Se foi pra revisão humana, guardamos só o motivo (os outros ficam vazios).
    return this.prisma.mensagem.create({
      data:
        resultado.status === "ok"
          ? {
              texto,
              status: "ok",
              categoria: resultado.categoria,
              urgencia: resultado.urgencia,
              respostaSugerida: resultado.resposta_sugerida,
              tentativas: resultado.tentativas,
            }
          : {
              texto,
              status: "revisao_humana",
              motivoRevisao: resultado.motivo,
              tentativas: resultado.tentativas,
            },
    });
  }

  async listar(limite: number): Promise<MensagemSalva[]> {
    return this.prisma.mensagem.findMany({
      orderBy: { criadoEm: "desc" },
      take: limite,
    });
  }
}
