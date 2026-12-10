const API_ORIGIN = "http://localhost:3000";

export async function enviarPost(
  rota: string,
  dados: Record<string, string>,
): Promise<unknown> {
  const resposta = await fetch(`${API_ORIGIN}${rota}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });

  let resultado: unknown;
  try {
    resultado = await resposta.json();
  } catch {
    throw new Error("A API retornou uma resposta inválida.");
  }

  if (!resposta.ok) {
    if (
      typeof resultado === "object" &&
      resultado !== null &&
      "detail" in resultado
    ) {
      if (typeof resultado.detail === "string") {
        throw new Error(resultado.detail);
      }

      if (Array.isArray(resultado.detail)) {
        throw new Error(
          "Confira se o e-mail é válido e se a senha tem pelo menos 8 caracteres.",
        );
      }
    }

    throw new Error(`A API respondeu com o status ${resposta.status}.`);
  }

  return resultado;
}
