import type { ResultadoTriagem } from "./triagem.js";

// Como a mensagem aparece depois de salva.
export type MensagemSalva = {
  id: number;
  texto: string;
  status: "ok" | "revisao_humana";
  categoria: string | null;
  urgencia: string | null;
  respostaSugerida: string | null;
  motivoRevisao: string | null;
  tentativas: number;
  criadoEm: Date;
};

// O que a API precisa do banco. É uma interface (como o ClassificadorIA)
// pra os testes usarem um banco falso, sem Postgres de verdade.
export interface RepositorioMensagens {
  salvar(texto: string, resultado: ResultadoTriagem): Promise<MensagemSalva>;
  listar(limite: number): Promise<MensagemSalva[]>;
}
