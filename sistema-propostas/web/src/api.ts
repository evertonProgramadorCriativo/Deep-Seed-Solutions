const API_ORIGIN = "http://localhost:3000";

async function lerResposta(resposta: Response): Promise<unknown> {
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
        throw new Error("Confira os dados enviados e tente novamente.");
      }
    }

    throw new Error(`A API respondeu com o status ${resposta.status}.`);
  }

  return resultado;
}

export async function buscarGet(rota: string): Promise<unknown> {
  const resposta = await fetch(`${API_ORIGIN}${rota}`);
  return lerResposta(resposta);
}

export async function enviarPost(
  rota: string,
  dados: Record<string, string | number | null>,
): Promise<unknown> {
  const resposta = await fetch(`${API_ORIGIN}${rota}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  return lerResposta(resposta);
}

export async function enviarPut(
  rota: string,
  dados: Record<string, string | number | null>,
): Promise<unknown> {
  const resposta = await fetch(`${API_ORIGIN}${rota}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  return lerResposta(resposta);
}
