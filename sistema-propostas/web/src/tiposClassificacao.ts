import { ehProposta, type Proposta } from "./tiposProposta";

type PropostaEliminada = {
  proposta: Proposta;
  motivos: string[];
};

export type ResultadoClassificacao = {
  limite_custo: number | string;
  limite_prazo: number;
  aprovadas: Proposta[];
  eliminadas: PropostaEliminada[];
};

function ehPropostaEliminada(valor: unknown): valor is PropostaEliminada {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  return (
    "proposta" in valor &&
    ehProposta(valor.proposta) &&
    "motivos" in valor &&
    Array.isArray(valor.motivos) &&
    valor.motivos.every((motivo) => typeof motivo === "string")
  );
}

export function ehResultadoClassificacao(
  valor: unknown,
): valor is ResultadoClassificacao {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  const limiteCustoValido =
    "limite_custo" in valor &&
    ((typeof valor.limite_custo === "number" &&
      Number.isFinite(valor.limite_custo)) ||
      (typeof valor.limite_custo === "string" &&
        valor.limite_custo.trim() !== "" &&
        Number.isFinite(Number(valor.limite_custo))));

  return (
    limiteCustoValido &&
    "limite_prazo" in valor &&
    typeof valor.limite_prazo === "number" &&
    Number.isInteger(valor.limite_prazo) &&
    "aprovadas" in valor &&
    Array.isArray(valor.aprovadas) &&
    valor.aprovadas.every(ehProposta) &&
    "eliminadas" in valor &&
    Array.isArray(valor.eliminadas) &&
    valor.eliminadas.every(ehPropostaEliminada)
  );
}
