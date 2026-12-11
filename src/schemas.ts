import { z } from "zod";

// As listas fechadas do que a IA pode responder. O Zod usa elas pra
// recusar qualquer valor inventado (ex.: "categoria": "pedido_novo").
export const CATEGORIAS = [
  "novo_pedido",
  "orcamento",
  "status_pedido",
  "reclamacao",
  "duvida",
  "spam",
] as const;

export const URGENCIAS = ["baixa", "media", "alta"] as const;

// O "contrato" do que a IA precisa devolver.
export const resultadoIASchema = z.object({
  categoria: z.enum(CATEGORIAS),
  urgencia: z.enum(URGENCIAS),
  resposta_sugerida: z.string().trim().min(1).max(600),
});

export type ResultadoIA = z.infer<typeof resultadoIASchema>;

// O que a nossa API aceita receber em POST /mensagens.
export const corpoMensagemSchema = z.object({
  texto: z.string().trim().min(1).max(2000),
});
