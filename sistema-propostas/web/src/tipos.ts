export type Usuario = {
  id: number;
  nome: string;
  email: string;
  papel: string;
};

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
    typeof valor.papel === "string"
  );
}
