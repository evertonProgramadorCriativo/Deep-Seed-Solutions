import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { buscarGet, enviarPut } from "./api";
import FormularioProposta, {
  type DadosFormularioProposta,
} from "./FormularioProposta";
import { ehProposta, type Proposta } from "./tiposProposta";

function EditarProposta() {
  const { propostaId } = useParams<{ propostaId: string }>();
  const [proposta, setProposta] = useState<Proposta | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    const id = Number(propostaId);

    setProposta(null);
    setErro(null);
    setSucesso(null);
    setCarregando(true);

    if (!Number.isSafeInteger(id) || id <= 0) {
      setErro("O identificador da proposta é inválido.");
      setCarregando(false);
      return () => {
        ativo = false;
      };
    }

    async function carregarProposta() {
      try {
        const resultado = await buscarGet(`/propostas/${id}`);
        if (!ehProposta(resultado)) {
          throw new Error("A resposta da API contém dados inválidos.");
        }

        if (ativo) {
          setProposta(resultado);
        }
      } catch (falha) {
        if (ativo) {
          setErro(
            falha instanceof Error
              ? falha.message
              : "Não foi possível carregar a proposta.",
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarProposta();
    return () => {
      ativo = false;
    };
  }, [propostaId]);

  async function salvarAlteracoes(dados: DadosFormularioProposta) {
    if (!proposta) {
      return;
    }

    setSalvando(true);
    setErro(null);
    setSucesso(null);

    try {
      const { codigo: _codigo, ...campos } = dados;
      const resultado = await enviarPut(
        `/propostas/${proposta.id}`,
        campos,
      );
      if (!ehProposta(resultado) || resultado.id !== proposta.id) {
        throw new Error("A resposta da API não contém os dados esperados.");
      }

      setProposta(resultado);
      setSucesso(`Proposta ${resultado.codigo} atualizada com sucesso.`);
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível atualizar a proposta.",
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <section className="cartao-cadastro" role="status">
        Carregando proposta...
      </section>
    );
  }

  if (!proposta) {
    return (
      <section className="cartao-cadastro" aria-labelledby="titulo-edicao-erro">
        <p className="sobretitulo">Propostas</p>
        <h1 id="titulo-edicao-erro">Não foi possível abrir a proposta</h1>
        {erro && (
          <p className="mensagem erro" role="alert">
            {erro}
          </p>
        )}
        <Link className="botao" to="/propostas">
          Voltar às propostas
        </Link>
      </section>
    );
  }

  return (
    <FormularioProposta
      titulo={`Editar proposta ${proposta.codigo}`}
      descricao="Altere os dados necessários. O código da proposta não pode ser modificado."
      valoresIniciais={{
        ...proposta,
        custo_reais:
          proposta.custo_reais === null ? null : Number(proposta.custo_reais),
      }}
      codigoEditavel={false}
      textoBotao="Salvar alterações"
      salvando={salvando}
      erro={erro}
      sucesso={
        sucesso && (
          <>
            {sucesso} <Link to="/propostas">Voltar à lista</Link>
          </>
        )
      }
      aoEnviar={salvarAlteracoes}
    />
  );
}

export default EditarProposta;
