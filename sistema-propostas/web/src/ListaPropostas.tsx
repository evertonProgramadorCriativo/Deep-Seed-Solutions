import { useEffect, useState } from "react";
import { buscarGet } from "./api";

type Proposta = {
  codigo: string;
  fornecedor: string;
  custo_reais: number | string | null;
  prazo_dias_uteis: number | null;
  pessoas: number | null;
};

function ehProposta(valor: unknown): valor is Proposta {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  return (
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
        Number.isFinite(valor.prazo_dias_uteis))) &&
    "pessoas" in valor &&
    (valor.pessoas === null ||
      (typeof valor.pessoas === "number" && Number.isFinite(valor.pessoas)))
  );
}

function ehListaPropostas(valor: unknown): valor is Proposta[] {
  return Array.isArray(valor) && valor.every(ehProposta);
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function ListaPropostas() {
  const [propostas, setPropostas] = useState<Proposta[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregarPropostas() {
      try {
        const resultado = await buscarGet("/propostas");
        if (!ehListaPropostas(resultado)) {
          throw new Error("A resposta da API contém dados inválidos.");
        }

        if (ativo) {
          setPropostas(resultado);
        }
      } catch (falha) {
        if (ativo) {
          setErro(
            falha instanceof Error
              ? falha.message
              : "Não foi possível carregar as propostas.",
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarPropostas();
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <section className="cartao-propostas" aria-labelledby="titulo-propostas">
      <p className="sobretitulo">Área do sistema</p>
      <h1 id="titulo-propostas">Propostas</h1>
      <p className="descricao">
        Propostas carregadas pela API a partir do banco de dados.
      </p>
      {carregando && <p role="status">Carregando propostas...</p>}
      {erro && (
        <p className="mensagem erro" role="alert">
          {erro}
        </p>
      )}
      {!carregando && !erro && propostas.length === 0 && (
        <p>Nenhuma proposta cadastrada.</p>
      )}
      {!carregando && !erro && propostas.length > 0 && (
        <div className="tabela-propostas-wrapper">
          <table className="tabela-propostas">
            <caption>Propostas cadastradas</caption>
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">Fornecedor</th>
                <th scope="col">Custo</th>
                <th scope="col">Prazo</th>
                <th scope="col">Pessoas</th>
              </tr>
            </thead>
            <tbody>
              {propostas.map((proposta) => (
                <tr key={proposta.codigo}>
                  <th scope="row">{proposta.codigo}</th>
                  <td>{proposta.fornecedor}</td>
                  <td>
                    {proposta.custo_reais === null
                      ? "Não informado"
                      : formatadorMoeda.format(Number(proposta.custo_reais))}
                  </td>
                  <td>
                    {proposta.prazo_dias_uteis === null
                      ? "Não informado"
                      : `${proposta.prazo_dias_uteis} dias úteis`}
                  </td>
                  <td>{proposta.pessoas ?? "Não informado"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default ListaPropostas;
