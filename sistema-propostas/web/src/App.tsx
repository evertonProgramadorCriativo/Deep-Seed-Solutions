import { useEffect, useState } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Cadastro from "./Cadastro";
import Login from "./Login";
import "./App.css";
import { ehUsuario, type Usuario } from "./tipos";

const CHAVE_USUARIO = "usuario";

type InicioProps = {
  usuario: Usuario | null;
  avisoSessao: string | null;
};

function Inicio({ usuario, avisoSessao }: InicioProps) {
  return (
    <section className="boas-vindas" aria-labelledby="titulo-inicio">
      <p className="sobretitulo">Sistema de propostas</p>
      {usuario ? (
        <>
          <h1 id="titulo-inicio">Bem-vindo, {usuario.nome}.</h1>
          <p className="descricao">
            Sua sessão de demonstração está guardada neste navegador.
          </p>
          <p className="aviso-sessao">
            Esta sessão é apenas visual; as rotas ainda não são protegidas por
            token.
          </p>
        </>
      ) : (
        <>
          <h1 id="titulo-inicio">Organize propostas em um só lugar.</h1>
          <p className="descricao">
            Acompanhe fornecedores e encontre a melhor proposta para cada
            necessidade.
          </p>
          <Link className="botao" to="/cadastro">
            Criar uma conta
          </Link>
        </>
      )}
      {avisoSessao && (
        <p className="mensagem erro" role="alert">
          {avisoSessao}
        </p>
      )}
      <a className="link-saude" href="http://localhost:3000/saude">
        Conferir resposta da API
      </a>
    </section>
  );
}

function PaginaNaoEncontrada() {
  return (
    <section className="boas-vindas" aria-labelledby="titulo-nao-encontrado">
      <p className="sobretitulo">Página não encontrada</p>
      <h1 id="titulo-nao-encontrado">Este endereço não existe.</h1>
      <Link className="botao" to="/">
        Voltar ao início
      </Link>
    </section>
  );
}

function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [avisoSessao, setAvisoSessao] = useState<string | null>(null);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE_USUARIO);
      if (salvo === null) {
        return;
      }

      const recuperado: unknown = JSON.parse(salvo);
      if (!ehUsuario(recuperado)) {
        localStorage.removeItem(CHAVE_USUARIO);
        setAvisoSessao("Os dados salvos não são válidos. Entre novamente.");
        return;
      }

      setUsuario(recuperado);
    } catch {
      setAvisoSessao("Não foi possível carregar os dados salvos da sessão.");
    }
  }, []);

  function entrar(usuarioLogado: Usuario) {
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuarioLogado));
    setUsuario(usuarioLogado);
    setAvisoSessao(null);
  }

  function sair() {
    localStorage.removeItem(CHAVE_USUARIO);
    setUsuario(null);
  }

  return (
    <BrowserRouter>
      <div className="pagina">
        <header className="cabecalho">
          <Link className="marca" to="/">
            Propostas
          </Link>
          <nav aria-label="Navegação principal">
            {usuario ? (
              <>
                <span className="texto-navegacao">Olá, {usuario.nome}</span>
                <button className="botao-sair" type="button" onClick={sair}>
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link className="link-navegacao" to="/login">
                  Entrar
                </Link>
                <Link className="link-navegacao" to="/cadastro">
                  Criar conta
                </Link>
              </>
            )}
          </nav>
        </header>

        <main>
          <Routes>
            <Route
              path="/"
              element={<Inicio usuario={usuario} avisoSessao={avisoSessao} />}
            />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/login" element={<Login aoEntrar={entrar} />} />
            <Route path="*" element={<PaginaNaoEncontrada />} />
          </Routes>
        </main>

        <footer className="rodape">
          <p>Projeto de estudo · dados de demonstração</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
