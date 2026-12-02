
import { requisicaoAPI } from "./api";

export function listarTreinos() {
  return requisicaoAPI("/treinos");
}

export function cadastrarTreino(treino) {
  return requisicaoAPI("/treinos", {
    method: "POST",
    body: JSON.stringify(treino),
  });
}

export function listarExerciciosDoTreino(treinoId) {
  return requisicaoAPI(`/treinos/${treinoId}/exercicios`);
}

export function adicionarExercicioAoTreino(treinoId, exercicio) {
  return requisicaoAPI(`/treinos/${treinoId}/exercicios`, {
    method: "POST",
    body: JSON.stringify(exercicio),
  });
}

export function excluirTreino(treinoId) {
  return requisicaoAPI(`/treinos/${treinoId}`, {
    method: "DELETE",
  });
}

export function removerExercicioDoTreino(treinoId, treinoExercicioId) {
  return requisicaoAPI(
    `/treinos/${treinoId}/exercicios/${treinoExercicioId}`,
    { method: "DELETE" }
  );
}

export function listarAlunosDoTreino(treinoId) {
  return requisicaoAPI(`/treinos/${treinoId}/alunos`);
}

export function atribuirTreinoAoAluno(treinoId, alunoId) {
  return requisicaoAPI(`/treinos/${treinoId}/alunos`, {
    method: "POST",
    body: JSON.stringify({ alunoId }),
  });
}

export function removerTreinoDoAluno(treinoId, alunoId) {
  return requisicaoAPI(`/treinos/${treinoId}/alunos/${alunoId}`, {
    method: "DELETE",
  });
}