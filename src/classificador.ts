// O que qualquer "cérebro" de IA precisa saber fazer: receber o texto
// e devolver algo. O retorno é `unknown` DE PROPÓSITO: a IA não é
// confiável, então quem chama é obrigado a validar (com Zod) antes de usar.
//
// Ter uma interface permite trocar o Ollama por outra IA (ex.: Gemini)
// sem mexer no resto do código.
export interface ClassificadorIA {
  classificar(texto: string): Promise<unknown>;
}
