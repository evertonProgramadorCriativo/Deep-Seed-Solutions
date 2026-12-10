export type Papel = "comum" | "admin" | "super_admin";

export type Usuario = {
  id: number;
  nome: string;
  email: string;
  papel: Papel;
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
