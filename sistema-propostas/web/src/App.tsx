import "./App.css";

function App() {
  return (
    <div className="pagina">
      <header className="cabecalho">
        <p className="marca">Propostas</p>
      </header>

      <main>
        <section className="boas-vindas" aria-labelledby="titulo">
          <p className="sobretitulo">Sistema de propostas</p>
          <h1 id="titulo">A base está pronta para começar.</h1>
          <p className="descricao">
            Aqui vamos construir as telas em partes. Por enquanto, este conteúdo
            é texto fixo; depois vamos buscar propostas na API e no banco.
          </p>
          <a className="link-saude" href="http://localhost:3000/saude">
            Conferir resposta da API
          </a>
        </section>
      </main>

      <footer className="rodape">
        <p>Projeto de estudo · dados de demonstração</p>
      </footer>
    </div>
  );
}

export default App;
