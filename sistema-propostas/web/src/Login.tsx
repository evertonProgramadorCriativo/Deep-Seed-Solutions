import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { enviarPost } from "./api";
import { ehUsuario, type Usuario } from "./tipos";

type LoginProps = {
  aoEntrar: (usuario: Usuario) => void;
};

function Login({ aoEntrar }: LoginProps) {
  const navegar = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviarLogin(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);

    setEnviando(true);
    setErro(null);

    try {
      const resultado = await enviarPost("/login", {
        email: String(dados.get("email") ?? ""),
        senha: String(dados.get("senha") ?? ""),
      });

      if (!ehUsuario(resultado)) {
        throw new Error("A resposta da API não contém os dados esperados.");
      }

      aoEntrar(resultado);
      navegar("/");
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
    <section className="cartao-cadastro" aria-labelledby="titulo-login">
      <p className="sobretitulo">Acesso</p>
      <h1 id="titulo-login">Entre na sua conta</h1>
      <p className="descricao">Use o e-mail e a senha do seu cadastro.</p>

      <form className="formulario" onSubmit={enviarLogin}>
        <label htmlFor="email-login">E-mail</label>
        <input
          id="email-login"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={320}
          required
        />

        <label htmlFor="senha-login">Senha</label>
        <input
          id="senha-login"
          name="senha"
          type="password"
          autoComplete="current-password"
          minLength={8}
          maxLength={72}
          required
        />

        <button className="botao" type="submit" disabled={enviando}>
          {enviando ? "Verificando..." : "Entrar"}
        </button>
      </form>

      {erro && (
        <p className="mensagem erro" role="alert">
          {erro}
        </p>
      )}

      <p className="alternativa-conta">
        Ainda não tem conta? <Link to="/cadastro">Criar cadastro</Link>
      </p>
    </section>
  );
}

export default Login;
