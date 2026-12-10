import { type FormEvent, useEffect, useState } from "react";
import { buscarGet, enviarPut } from "./api";

type Configuracao = {
  limite_custo: number | string;
  limite_prazo: number;
};

function ehConfiguracao(valor: unknown): valor is Configuracao {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  return (
    "limite_custo" in valor &&
    ((typeof valor.limite_custo === "number" &&
      Number.isFinite(valor.limite_custo)) ||
      (typeof valor.limite_custo === "string" &&
        valor.limite_custo.trim() !== "" &&
        Number.isFinite(Number(valor.limite_custo)))) &&
    "limite_prazo" in valor &&
    typeof valor.limite_prazo === "number" &&
    Number.isInteger(valor.limite_prazo)
  );
}

function Configuracoes() {
  const [limiteCusto, setLimiteCusto] = useState("");
  const [limitePrazo, setLimitePrazo] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [configuracaoCarregada, setConfiguracaoCarregada] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregarConfiguracoes() {
      try {
        const resultado = await buscarGet("/configuracoes");
        if (!ehConfiguracao(resultado)) {
          throw new Error("A resposta da API contém dados inválidos.");
        }

        if (ativo) {
          setLimiteCusto(String(resultado.limite_custo));
          setLimitePrazo(String(resultado.limite_prazo));
          setConfiguracaoCarregada(true);
        }
      } catch (falha) {
        if (ativo) {
          setErro(
            falha instanceof Error
              ? falha.message
              : "Não foi possível carregar as configurações.",
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarConfiguracoes();
    return () => {
      ativo = false;
    };
  }, []);

  async function salvarConfiguracoes(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setSalvando(true);
    setErro(null);
    setSucesso(null);

    try {
      const resultado = await enviarPut("/configuracoes", {
        limite_custo: Number(limiteCusto),
        limite_prazo: Number(limitePrazo),
      });
      if (!ehConfiguracao(resultado)) {
        throw new Error("A resposta da API contém dados inválidos.");
      }

      setLimiteCusto(String(resultado.limite_custo));
      setLimitePrazo(String(resultado.limite_prazo));
      setSucesso("Limites salvos. A classificação já usa esses valores.");
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível salvar as configurações.",
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <section className="cartao-cadastro" role="status">
        Carregando configurações...
      </section>
    );
  }

  if (!configuracaoCarregada) {
    return (
      <section
        className="cartao-cadastro"
        aria-labelledby="titulo-configuracoes-erro"
      >
        <p className="sobretitulo">Administração</p>
        <h1 id="titulo-configuracoes-erro">Configurações indisponíveis</h1>
        <p className="mensagem erro" role="alert">
          {erro ?? "Não foi possível carregar as configurações."}
        </p>
        <p className="descricao">
          Verifique se a API está disponível e recarregue esta página.
        </p>
      </section>
    );
  }

  return (
    <section className="cartao-cadastro" aria-labelledby="titulo-configuracoes">
      <p className="sobretitulo">Administração</p>
      <h1 id="titulo-configuracoes">Configurações</h1>
      <p className="descricao">
        Defina o custo máximo e o prazo máximo aceitos pela classificação.
      </p>

      <form className="formulario" onSubmit={salvarConfiguracoes}>
        <label htmlFor="limite-custo">Limite de custo em reais</label>
        <input
          id="limite-custo"
          name="limite_custo"
          type="number"
          min="0"
          step="0.01"
          value={limiteCusto}
          onChange={(evento) => setLimiteCusto(evento.target.value)}
          required
        />

        <label htmlFor="limite-prazo">Limite de prazo em dias úteis</label>
        <input
          id="limite-prazo"
          name="limite_prazo"
          type="number"
          min="0"
          step="1"
          value={limitePrazo}
          onChange={(evento) => setLimitePrazo(evento.target.value)}
          required
        />

        <button className="botao" type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar limites"}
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

export default Configuracoes;
