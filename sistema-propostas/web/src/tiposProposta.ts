export type Proposta = {
  id: number;
  codigo: string;
  fornecedor: string;
  custo_reais: number | string | null;
  prazo_dias_uteis: number | null;
  pessoas: number | null;
};

export function ehProposta(valor: unknown): valor is Proposta {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  return (
    "id" in valor &&
    typeof valor.id === "number" &&
    Number.isSafeInteger(valor.id) &&
    valor.id > 0 &&
    "codigo" in valor &&
    typeof valor.codigo === "string" &&
    "fornecedor" in valor &&
    typeof valor.fornecedor === "string" &&
    "custo_reais" in valor &&
    (valor.custo_reais === null ||
      (typeof valor.custo_reais === "number" &&
        Number.isFinite(valor.custo_reais)) ||
      (typeof valor.custo_reais === "string" &&
        valor.custo_reais.trim() !== "" &&
        Number.isFinite(Number(valor.custo_reais)))) &&
    "prazo_dias_uteis" in valor &&
    (valor.prazo_dias_uteis === null ||
      (typeof valor.prazo_dias_uteis === "number" &&
        Number.isInteger(valor.prazo_dias_uteis))) &&
    "pessoas" in valor &&
    (valor.pessoas === null ||
      (typeof valor.pessoas === "number" && Number.isInteger(valor.pessoas)))
  );
}

export function ehListaPropostas(valor: unknown): valor is Proposta[] {
  return Array.isArray(valor) && valor.every(ehProposta);
}
