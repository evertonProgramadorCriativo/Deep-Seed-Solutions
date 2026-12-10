import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { buscarGet, enviarDelete } from "./api";
import {
  ehListaPropostas,
  ehProposta,
  type Proposta,
} from "./tiposProposta";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

type ListaPropostasProps = {
  podeEditar: boolean;
};

function ListaPropostas({ podeEditar }: ListaPropostasProps) {
  const [propostas, setPropostas] = useState<Proposta[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);
  const [sucessoExclusao, setSucessoExclusao] = useState<string | null>(null);
  const [excluindoId, setExcluindoId] = useState<number | null>(null);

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

  async function excluirProposta(proposta: Proposta) {
    setExcluindoId(proposta.id);
    setErroExclusao(null);
    setSucessoExclusao(null);

    try {
      const resultado = await enviarDelete(`/propostas/${proposta.id}`);
      if (!ehProposta(resultado) || resultado.id !== proposta.id) {
        throw new Error("A resposta da API não contém os dados esperados.");
      }

      setPropostas((atuais) =>
        atuais.filter((item) => item.id !== proposta.id),
      );
      setSucessoExclusao(`Proposta ${proposta.codigo} excluída.`);
    } catch (falha) {
      setErroExclusao(
        falha instanceof Error
          ? falha.message
          : "Não foi possível excluir a proposta.",
      );
    } finally {
      setExcluindoId(null);
    }
  }

  function confirmarExclusao(proposta: Proposta) {
    const confirmou = window.confirm(
      `Deseja excluir a proposta ${proposta.codigo}? Esta ação não pode ser desfeita.`,
    );
    if (confirmou) {
      void excluirProposta(proposta);
    }
  }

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
      {erroExclusao && (
        <p className="mensagem erro" role="alert">
          {erroExclusao}
        </p>
      )}
      {sucessoExclusao && (
        <p className="mensagem sucesso" role="status">
          {sucessoExclusao}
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
                {podeEditar && <th scope="col">Ações</th>}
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
                  {podeEditar && (
                    <td>
                      <Link
                        className="link-navegacao"
                        to={`/propostas/${proposta.id}/editar`}
                      >
                        Editar
                      </Link>
                      <button
                        className="botao-acao-perigo"
                        type="button"
                        disabled={excluindoId !== null}
                        onClick={() => confirmarExclusao(proposta)}
                      >
                        {excluindoId === proposta.id
                          ? "Excluindo..."
                          : "Excluir"}
                      </button>
                    </td>
                  )}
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
