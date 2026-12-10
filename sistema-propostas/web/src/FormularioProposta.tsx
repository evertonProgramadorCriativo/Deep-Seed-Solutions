import { type FormEvent, type ReactNode } from "react";

export type DadosFormularioProposta = {
  codigo: string;
  fornecedor: string;
  custo_reais: number | null;
  prazo_dias_uteis: number | null;
  pessoas: number | null;
};

type FormularioPropostaProps = {
  titulo: string;
  descricao: string;
  valoresIniciais?: Partial<DadosFormularioProposta>;
  codigoEditavel: boolean;
  textoBotao: string;
  salvando: boolean;
  erro: string | null;
  sucesso?: ReactNode;
  aoEnviar: (dados: DadosFormularioProposta) => Promise<void>;
};

function numeroOuNulo(valor: FormDataEntryValue | null): number | null {
  if (typeof valor !== "string" || valor.trim() === "") {
    return null;
  }

  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

function FormularioProposta({
  titulo,
  descricao,
  valoresIniciais,
  codigoEditavel,
  textoBotao,
  salvando,
  erro,
  sucesso,
  aoEnviar,
}: FormularioPropostaProps) {
  async function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);

    await aoEnviar({
      codigo: String(dados.get("codigo") ?? ""),
      fornecedor: String(dados.get("fornecedor") ?? ""),
      custo_reais: numeroOuNulo(dados.get("custo_reais")),
      prazo_dias_uteis: numeroOuNulo(dados.get("prazo_dias_uteis")),
      pessoas: numeroOuNulo(dados.get("pessoas")),
    });
  }

  return (
    <section className="cartao-cadastro" aria-labelledby="titulo-formulario-proposta">
      <p className="sobretitulo">Propostas</p>
      <h1 id="titulo-formulario-proposta">{titulo}</h1>
      <p className="descricao">{descricao}</p>

      <form className="formulario" onSubmit={enviarFormulario}>
        <label htmlFor="codigo-proposta">Código</label>
        <input
          id="codigo-proposta"
          name="codigo"
          type="text"
          maxLength={50}
          defaultValue={valoresIniciais?.codigo ?? ""}
          readOnly={!codigoEditavel}
          required
        />

        <label htmlFor="fornecedor-proposta">Fornecedor</label>
        <input
          id="fornecedor-proposta"
          name="fornecedor"
          type="text"
          maxLength={200}
          defaultValue={valoresIniciais?.fornecedor ?? ""}
          required
        />

        <label htmlFor="custo-proposta">Custo em reais</label>
        <input
          id="custo-proposta"
          name="custo_reais"
          type="number"
          min="0"
          step="0.01"
          defaultValue={valoresIniciais?.custo_reais ?? ""}
        />

        <label htmlFor="prazo-proposta">Prazo em dias úteis</label>
        <input
          id="prazo-proposta"
          name="prazo_dias_uteis"
          type="number"
          min="0"
          step="1"
          defaultValue={valoresIniciais?.prazo_dias_uteis ?? ""}
        />

        <label htmlFor="pessoas-proposta">Quantidade de pessoas</label>
        <input
          id="pessoas-proposta"
          name="pessoas"
          type="number"
          min="0"
          step="1"
          defaultValue={valoresIniciais?.pessoas ?? ""}
        />

        <button className="botao" type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : textoBotao}
        </button>
      </form>

      {erro && (
        <p className="mensagem erro" role="alert">
          {erro}
        </p>
      )}

      {sucesso && (
        <p className="mensagem sucesso" role="status">
          {sucesso}
        </p>
      )}
    </section>
  );
}

export default FormularioProposta;
