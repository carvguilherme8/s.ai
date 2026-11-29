/**
 * Chave do rascunho das respostas no localStorage do aluno.
 * Fica fora do `form-responder.tsx` ("use client") porque a página de resultado, que é um
 * Server Component, também precisa calcular a chave para limpar o rascunho depois da entrega.
 */
export function chaveRascunhoLocal(atividadeId: string, alunoId: string) {
  return `sai:rascunho:${atividadeId}:${alunoId}`;
}
