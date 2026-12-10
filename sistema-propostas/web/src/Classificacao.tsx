import { useEffect, useState } from "react";
import { buscarGet } from "./api";

type Proposta = {
  codigo: string;
  fornecedor: string;
  custo_reais: number | string | null;
  prazo_dias_uteis: number | null;
  pessoas: number | null;
};

type PropostaEliminada = {
  proposta: Proposta;
  motivos: string[];
};

type ResultadoClassificacao = {
  limite_custo: number | string;
  limite_prazo: number;
  aprovadas: Proposta[];
  eliminadas: PropostaEliminada[];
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
        Number.isInteger(valor.prazo_dias_uteis))) &&
    "pessoas" in valor &&
    (valor.pessoas === null ||
      (typeof valor.pessoas === "number" && Number.isInteger(valor.pessoas)))
  );
}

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

function ehResultadoClassificacao(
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

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarCusto(custo: number | string | null) {
  return custo === null
    ? "Não informado"
    : formatadorMoeda.format(Number(custo));
}

function Classificacao() {
  const [resultado, setResultado] =
    useState<ResultadoClassificacao | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregarClassificacao() {
      try {
        const resposta = await buscarGet("/classificacao");
        if (!ehResultadoClassificacao(resposta)) {
          throw new Error("A resposta da API contém dados inválidos.");
        }

        if (ativo) {
          setResultado(resposta);
        }
      } catch (falha) {
        if (ativo) {
          setErro(
            falha instanceof Error
              ? falha.message
              : "Não foi possível carregar a classificação.",
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarClassificacao();
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <section className="cartao-propostas" aria-labelledby="titulo-classificacao">
      <p className="sobretitulo">Área do sistema</p>
      <h1 id="titulo-classificacao">Classificação</h1>
      <p className="descricao">
        A fila usa os limites e as propostas salvos no banco de dados.
      </p>

      {carregando && <p role="status">Calculando classificação...</p>}
      {erro && (
        <p className="mensagem erro" role="alert">
          {erro}
        </p>
      )}
      {resultado && (
        <>
          <p className="aviso-sessao">
            Limites aplicados: custo até{" "}
            {formatadorMoeda.format(Number(resultado.limite_custo))} e prazo
            até {resultado.limite_prazo} dias úteis.
          </p>

          <section className="classificacao-secao" aria-labelledby="aprovadas">
            <h2 id="aprovadas">Fila de aprovadas</h2>
            {resultado.aprovadas.length === 0 ? (
              <p>Nenhuma proposta aprovada.</p>
            ) : (
              <div className="tabela-propostas-wrapper">
                <table className="tabela-propostas">
                  <caption>Propostas aprovadas em ordem de classificação</caption>
                  <thead>
                    <tr>
                      <th scope="col">Posição</th>
                      <th scope="col">Código</th>
                      <th scope="col">Fornecedor</th>
                      <th scope="col">Custo</th>
                      <th scope="col">Prazo</th>
                      <th scope="col">Pessoas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultado.aprovadas.map((proposta, indice) => (
                      <tr key={proposta.codigo}>
                        <td>{indice + 1}</td>
                        <th scope="row">{proposta.codigo}</th>
                        <td>{proposta.fornecedor}</td>
                        <td>{formatarCusto(proposta.custo_reais)}</td>
                        <td>{proposta.prazo_dias_uteis} dias úteis</td>
                        <td>{proposta.pessoas}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section
            className="classificacao-secao"
            aria-labelledby="eliminadas"
          >
            <h2 id="eliminadas">Propostas eliminadas</h2>
            {resultado.eliminadas.length === 0 ? (
              <p>Nenhuma proposta eliminada.</p>
            ) : (
              <div className="tabela-propostas-wrapper">
                <table className="tabela-propostas">
                  <caption>Propostas que não atenderam às regras</caption>
                  <thead>
                    <tr>
                      <th scope="col">Código</th>
                      <th scope="col">Fornecedor</th>
                      <th scope="col">Motivos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultado.eliminadas.map((item) => (
                      <tr key={item.proposta.codigo}>
                        <th scope="row">{item.proposta.codigo}</th>
                        <td>{item.proposta.fornecedor}</td>
                        <td>{item.motivos.join("; ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </section>
  );
}

export default Classificacao;
