import { requisicaoAPI } from "./api";

export function trocarSenha(senhaAtual, novaSenha) {
  return requisicaoAPI("/auth/senha", {
    method: "PUT",
    body: JSON.stringify({ senhaAtual, novaSenha }),
  });
}