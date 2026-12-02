import { requisicaoAPI } from "./api";

export function listarAlunos() {
  return requisicaoAPI("/alunos");
}

export function cadastrarAluno(aluno) {
  return requisicaoAPI("/alunos", {
    method: "POST",
    body: JSON.stringify(aluno),
  });
}

export function atualizarAluno(id, aluno) {
  return requisicaoAPI(`/alunos/${id}`, {
    method: "PUT",
    body: JSON.stringify(aluno),
  });
}

export function excluirAluno(id) {
  return requisicaoAPI(`/alunos/${id}`, {
    method: "DELETE",
  });
}