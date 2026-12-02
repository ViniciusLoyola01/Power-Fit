import { requisicaoAPI } from "./api";

// ALUNO
export function enviarComentario(comentario) {
  return requisicaoAPI("/comentarios", {
    method: "POST",
    body: JSON.stringify(comentario),
  });
}

export function listarMeusComentarios() {
  return requisicaoAPI("/comentarios/meus");
}

// PERSONAL
export function listarComentarios() {
  return requisicaoAPI("/comentarios");
}

export function marcarComentarioLido(comentarioId, lido = true) {
  return requisicaoAPI(`/comentarios/${comentarioId}/lido`, {
    method: "PATCH",
    body: JSON.stringify({ lido }),
  });
}
