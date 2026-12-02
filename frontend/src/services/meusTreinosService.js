import { requisicaoAPI } from "./api";
 
export function listarMeusTreinos() {
  return requisicaoAPI("/meus-treinos");
}
 