import { requisicaoAPI } from "./api";
 
export function listarExercicios() {
  return requisicaoAPI("/exercicios");
}
 
export function cadastrarExercicio(exercicio) {
  return requisicaoAPI("/exercicios", {
    method: "POST",
    body: JSON.stringify(exercicio),
  });
}
 
export function atualizarExercicio(id, exercicio) {
  return requisicaoAPI(`/exercicios/${id}`, {
    method: "PUT",
    body: JSON.stringify(exercicio),
  });
}
 
export function excluirExercicio(id) {
  return requisicaoAPI(`/exercicios/${id}`, {
    method: "DELETE",
  });
}
 