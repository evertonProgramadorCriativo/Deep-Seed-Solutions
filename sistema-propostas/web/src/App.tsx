import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Cadastro from "./Cadastro";
import "./App.css";

function Inicio() {
  return (
    <section className="boas-vindas" aria-labelledby="titulo-inicio">
      <p className="sobretitulo">Sistema de propostas</p>
      <h1 id="titulo-inicio">Organize propostas em um só lugar.</h1>
      <p className="descricao">
        Acompanhe fornecedores e encontre a melhor proposta para cada necessidade.
      </p>
      <Link className="botao" to="/cadastro">
        Criar uma conta
      </Link>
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
  return (
    <BrowserRouter>
      <div className="pagina">
        <header className="cabecalho">
          <Link className="marca" to="/">
            Propostas
          </Link>
          <nav aria-label="Navegação principal">
            <Link className="link-navegacao" to="/cadastro">
              Criar conta
            </Link>
          </nav>
        </header>

        <main>
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/cadastro" element={<Cadastro />} />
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
