import { type FormEvent, useState } from "react";

type UsuarioCriado = {
  id: number;
  nome: string;
  email: string;
  papel: string;
};

function ehUsuarioCriado(valor: unknown): valor is UsuarioCriado {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  return (
    "id" in valor &&
    typeof valor.id === "number" &&
    "nome" in valor &&
    typeof valor.nome === "string" &&
    "email" in valor &&
    typeof valor.email === "string" &&
    "papel" in valor &&
    typeof valor.papel === "string"
  );
}

function mensagemDeErro(resposta: unknown, status: number): string {
  if (
    typeof resposta === "object" &&
    resposta !== null &&
    "detail" in resposta
  ) {
    if (typeof resposta.detail === "string") {
      return resposta.detail;
    }

    if (Array.isArray(resposta.detail)) {
      return "Confira se o e-mail é válido e se a senha tem pelo menos 8 caracteres.";
    }
  }

  return `Não foi possível concluir o cadastro (HTTP ${status}).`;
}

function Cadastro() {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<UsuarioCriado | null>(null);

  async function enviarCadastro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);

    setEnviando(true);
    setErro(null);
    setUsuario(null);

    try {
      const resposta = await fetch("http://localhost:3000/cadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: dados.get("nome"),
          email: dados.get("email"),
          senha: dados.get("senha"),
        }),
      });

      let resultado: unknown;
      try {
        resultado = await resposta.json();
      } catch {
        throw new Error("A API retornou uma resposta inválida.");
      }

      if (!resposta.ok) {
        setErro(mensagemDeErro(resultado, resposta.status));
        return;
      }

      if (!ehUsuarioCriado(resultado)) {
        throw new Error("A resposta da API não contém os dados esperados.");
      }

      setUsuario(resultado);
      formulario.reset();
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível comunicar com a API.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="cartao-cadastro" aria-labelledby="titulo-cadastro">
      <p className="sobretitulo">Nova conta</p>
      <h1 id="titulo-cadastro">Crie seu cadastro</h1>
      <p className="descricao">
        Preencha seus dados para começar a usar o sistema.
      </p>

      <form className="formulario" onSubmit={enviarCadastro}>
        <label htmlFor="nome">Nome</label>
        <input
          id="nome"
          name="nome"
          type="text"
          autoComplete="name"
          maxLength={200}
          required
        />

        <label htmlFor="email">E-mail</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={320}
          required
        />

        <label htmlFor="senha">Senha</label>
        <input
          id="senha"
          name="senha"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />
        <p className="ajuda-campo">Use pelo menos 8 caracteres.</p>

        <button className="botao" type="submit" disabled={enviando}>
          {enviando ? "Enviando..." : "Criar conta"}
        </button>
      </form>

      {erro && (
        <p className="mensagem erro" role="alert">
          {erro}
        </p>
      )}

      {usuario && (
        <p className="mensagem sucesso" role="status">
          Cadastro criado para {usuario.nome}. Seu papel é {usuario.papel}.
        </p>
      )}
    </section>
  );
}

export default Cadastro;
