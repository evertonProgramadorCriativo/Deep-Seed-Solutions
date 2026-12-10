import { type FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { enviarPost } from "./api";

type PropostaCriada = {
  id: number;
  codigo: string;
  fornecedor: string;
};

function ehPropostaCriada(valor: unknown): valor is PropostaCriada {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  return (
    "id" in valor &&
    typeof valor.id === "number" &&
    "codigo" in valor &&
    typeof valor.codigo === "string" &&
    "fornecedor" in valor &&
    typeof valor.fornecedor === "string"
  );
}

function numeroOuNulo(valor: FormDataEntryValue | null): number | null {
  if (typeof valor !== "string" || valor.trim() === "") {
    return null;
  }

  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

function NovaProposta() {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [propostaCriada, setPropostaCriada] =
    useState<PropostaCriada | null>(null);

  async function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);

    setEnviando(true);
    setErro(null);
    setPropostaCriada(null);

    try {
      const resultado = await enviarPost("/propostas", {
        codigo: String(dados.get("codigo") ?? ""),
        fornecedor: String(dados.get("fornecedor") ?? ""),
        custo_reais: numeroOuNulo(dados.get("custo_reais")),
        prazo_dias_uteis: numeroOuNulo(dados.get("prazo_dias_uteis")),
        pessoas: numeroOuNulo(dados.get("pessoas")),
      });

      if (!ehPropostaCriada(resultado)) {
        throw new Error("A resposta da API não contém os dados esperados.");
      }

      setPropostaCriada(resultado);
      formulario.reset();
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível cadastrar a proposta.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="cartao-cadastro" aria-labelledby="titulo-nova-proposta">
      <p className="sobretitulo">Propostas</p>
      <h1 id="titulo-nova-proposta">Nova proposta</h1>
      <p className="descricao">
        Informe o fornecedor e os dados disponíveis. Os campos numéricos podem
        ficar vazios.
      </p>

      <form className="formulario" onSubmit={enviarFormulario}>
        <label htmlFor="codigo-proposta">Código</label>
        <input
          id="codigo-proposta"
          name="codigo"
          type="text"
          maxLength={50}
          required
        />

        <label htmlFor="fornecedor-proposta">Fornecedor</label>
        <input
          id="fornecedor-proposta"
          name="fornecedor"
          type="text"
          maxLength={200}
          required
        />

        <label htmlFor="custo-proposta">Custo em reais</label>
        <input
          id="custo-proposta"
          name="custo_reais"
          type="number"
          min="0"
          step="0.01"
        />

        <label htmlFor="prazo-proposta">Prazo em dias úteis</label>
        <input
          id="prazo-proposta"
          name="prazo_dias_uteis"
          type="number"
          min="0"
          step="1"
        />

        <label htmlFor="pessoas-proposta">Quantidade de pessoas</label>
        <input
          id="pessoas-proposta"
          name="pessoas"
          type="number"
          min="0"
          step="1"
        />

        <button className="botao" type="submit" disabled={enviando}>
          {enviando ? "Salvando..." : "Cadastrar proposta"}
        </button>
      </form>

      {erro && (
        <p className="mensagem erro" role="alert">
          {erro}
        </p>
      )}

      {propostaCriada && (
        <p className="mensagem sucesso" role="status">
          Proposta {propostaCriada.codigo} cadastrada para{" "}
          {propostaCriada.fornecedor}.{" "}
          <Link to="/propostas">Ver propostas</Link>
        </p>
      )}
    </section>
  );
}

export default NovaProposta;
