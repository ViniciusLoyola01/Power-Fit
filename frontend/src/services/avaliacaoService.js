
import { requisicaoAPI } from "./api";

// Listar avaliações físicas
export function listarAvaliacoes(alunoId) {
  return requisicaoAPI(`/alunos/${alunoId}/avaliacoes`);
}

// Cadastrar avaliação física
export function cadastrarAvaliacao(alunoId, avaliacao) {
  return requisicaoAPI(`/alunos/${alunoId}/avaliacoes`, {
    method: "POST",
    body: JSON.stringify(avaliacao),
  });
}

// Atualizar avaliação física
export function atualizarAvaliacao(alunoId, avaliacaoId, avaliacao) {
  return requisicaoAPI(
    `/alunos/${alunoId}/avaliacoes/${avaliacaoId}`,
    {
      method: "PUT",
      body: JSON.stringify(avaliacao),
    }
  );
}

// Excluir avaliação física
export function excluirAvaliacao(alunoId, avaliacaoId) {
  return requisicaoAPI(
    `/alunos/${alunoId}/avaliacoes/${avaliacaoId}`,
    {
      method: "DELETE",
    }
  );
}
