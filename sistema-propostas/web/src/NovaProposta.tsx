import { useState } from "react";
import { Link } from "react-router-dom";
import { enviarPost } from "./api";
import FormularioProposta, {
  type DadosFormularioProposta,
} from "./FormularioProposta";
import { ehProposta, type Proposta } from "./tiposProposta";

function NovaProposta() {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [propostaCriada, setPropostaCriada] = useState<Proposta | null>(null);

  async function enviarFormulario(dados: DadosFormularioProposta) {
    setEnviando(true);
    setErro(null);
    setPropostaCriada(null);

    try {
      const resultado = await enviarPost("/propostas", dados);
      if (!ehProposta(resultado)) {
        throw new Error("A resposta da API não contém os dados esperados.");
      }

      setPropostaCriada(resultado);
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
    <FormularioProposta
      key={propostaCriada?.id ?? "nova-proposta"}
      titulo="Nova proposta"
      descricao="Informe o fornecedor e os dados disponíveis. Os campos numéricos podem ficar vazios."
      codigoEditavel
      textoBotao="Cadastrar proposta"
      salvando={enviando}
      erro={erro}
      sucesso={
        propostaCriada && (
          <>
          Proposta {propostaCriada.codigo} cadastrada para{" "}
          {propostaCriada.fornecedor}.{" "}
          <Link to="/propostas">Ver propostas</Link>
          </>
        )
      }
      aoEnviar={enviarFormulario}
    />
  );
}

export default NovaProposta;
