import { type FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { enviarPost } from "./api";
import { ehUsuario, type Usuario } from "./tipos";

function Cadastro() {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  async function enviarCadastro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);

    setEnviando(true);
    setErro(null);
    setUsuario(null);

    try {
      const resultado = await enviarPost("/cadastro", {
        nome: String(dados.get("nome") ?? ""),
        email: String(dados.get("email") ?? ""),
        senha: String(dados.get("senha") ?? ""),
      });

      if (!ehUsuario(resultado)) {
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

      <p className="alternativa-conta">
        Já tem uma conta? <Link to="/login">Entrar</Link>
      </p>
    </section>
  );
}

export default Cadastro;
