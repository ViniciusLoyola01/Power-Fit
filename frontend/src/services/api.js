
const API_URL = "http://localhost:3000/api";

export async function requisicaoAPI(url, opcoes = {}) {
  const token = localStorage.getItem("token");

  const resposta = await fetch(`${API_URL}${url}`, {
    ...opcoes,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...opcoes.headers,
    },
  });

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(
      dados.message || "Não foi possível realizar a operação."
    );
  }

  return dados;
}
