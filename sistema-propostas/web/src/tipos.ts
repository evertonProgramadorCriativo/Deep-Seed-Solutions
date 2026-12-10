export type Papel = "comum" | "admin" | "super_admin";

export type Usuario = {
  id: number;
  nome: string;
  email: string;
  papel: Papel;
};

export type Sessao = {
  access_token: string;
  token_type: "bearer";
  usuario: Usuario;
};

function ehPapel(valor: unknown): valor is Papel {
  return valor === "comum" || valor === "admin" || valor === "super_admin";
}

export function ehUsuario(valor: unknown): valor is Usuario {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  return (
    "id" in valor &&
    typeof valor.id === "number" &&
    "nome" in valor &&
    typeof valor.nome === "string" &&
    "email" in valor &&
    typeof valor.email === "string" &&
    "papel" in valor &&
    ehPapel(valor.papel)
  );
}

export function ehListaUsuarios(valor: unknown): valor is Usuario[] {
  return Array.isArray(valor) && valor.every(ehUsuario);
}

export function ehSessao(valor: unknown): valor is Sessao {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  return (
    "access_token" in valor &&
    typeof valor.access_token === "string" &&
    valor.access_token.length > 0 &&
    "token_type" in valor &&
    valor.token_type === "bearer" &&
    "usuario" in valor &&
    ehUsuario(valor.usuario)
  );
}
