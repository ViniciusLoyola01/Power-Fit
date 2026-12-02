
import { requisicaoAPI } from "./api";

// Listar anamneses de um aluno
export function listarAnamneses(alunoId) {
  return requisicaoAPI(`/alunos/${alunoId}/anamnese`);
}

// Cadastrar anamnese
export function cadastrarAnamnese(alunoId, anamnese) {
  return requisicaoAPI(`/alunos/${alunoId}/anamnese`, {
    method: "POST",
    body: JSON.stringify(anamnese),
  });
}

// Atualizar anamnese
export function atualizarAnamnese(alunoId, anamneseId, anamnese) {
  return requisicaoAPI(
    `/alunos/${alunoId}/anamnese/${anamneseId}`,
    {
      method: "PUT",
      body: JSON.stringify(anamnese),
    }
  );
}

// Excluir anamnese
export function excluirAnamnese(alunoId, anamneseId) {
  return requisicaoAPI(
    `/alunos/${alunoId}/anamnese/${anamneseId}`,
    {
      method: "DELETE",
    }
  );
}
