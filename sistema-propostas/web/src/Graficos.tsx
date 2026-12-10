import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { buscarGet } from "./api";
import {
  ehResultadoClassificacao,
  type ResultadoClassificacao,
} from "./tiposClassificacao";

type DadoGrafico = {
  categoria: string;
  quantidade: number;
};

function Graficos() {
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
              : "Não foi possível carregar os dados do gráfico.",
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

  const dados: DadoGrafico[] = resultado
    ? [
        { categoria: "Aprovadas", quantidade: resultado.aprovadas.length },
        { categoria: "Eliminadas", quantidade: resultado.eliminadas.length },
      ]
    : [];

  return (
    <section className="cartao-propostas" aria-labelledby="titulo-graficos">
      <p className="sobretitulo">Área do sistema</p>
      <h1 id="titulo-graficos">Gráficos</h1>
      <p className="descricao">
        Compare a quantidade de propostas aprovadas e eliminadas com os limites
        atuais.
      </p>

      {carregando && <p role="status">Carregando dados do gráfico...</p>}
      {erro && (
        <p className="mensagem erro" role="alert">
          {erro}
        </p>
      )}
      {resultado && (
        <>
          <ul className="resumo-grafico" aria-label="Resumo da classificação">
            <li>
              Aprovadas
              <strong>{resultado.aprovadas.length}</strong>
            </li>
            <li>
              Eliminadas
              <strong>{resultado.eliminadas.length}</strong>
            </li>
          </ul>
          <div
            className="grafico-barras"
            role="img"
            aria-label={`Propostas aprovadas: ${resultado.aprovadas.length}; propostas eliminadas: ${resultado.eliminadas.length}.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dados}
                margin={{ top: 12, right: 16, bottom: 8, left: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="categoria" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="quantidade"
                  name="Propostas"
                  fill="#176b58"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}

export default Graficos;
