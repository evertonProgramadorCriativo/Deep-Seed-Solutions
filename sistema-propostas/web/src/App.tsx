import {
  lazy,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import Cadastro from "./Cadastro";
import Classificacao from "./Classificacao";
import Configuracoes from "./Configuracoes";
import EditarProposta from "./EditarProposta";
import ListaPropostas from "./ListaPropostas";
import Login from "./Login";
import NovaProposta from "./NovaProposta";
import Usuarios from "./Usuarios";
import "./App.css";
import { CHAVE_TOKEN } from "./api";
import { ehUsuario, type Papel, type Sessao, type Usuario } from "./tipos";

const Graficos = lazy(() => import("./Graficos"));

const CHAVE_USUARIO = "usuario";
const PAPEIS_TODOS: Papel[] = ["comum", "admin", "super_admin"];
const PAPEIS_ADMIN: Papel[] = ["admin", "super_admin"];
const PAPEIS_SUPER_ADMIN: Papel[] = ["super_admin"];

type ItemNavegacao = {
  texto: string;
  destino: string;
};

const ITENS_COMUNS: ItemNavegacao[] = [
  { texto: "Propostas", destino: "/propostas" },
  { texto: "Classificação", destino: "/classificacao" },
  { texto: "Gráficos", destino: "/graficos" },
];

const MENU_POR_PAPEL: Record<Papel, ItemNavegacao[]> = {
  comum: ITENS_COMUNS,
  admin: [
    ...ITENS_COMUNS,
    { texto: "Nova proposta", destino: "/propostas/nova" },
  ],
  super_admin: [
    ...ITENS_COMUNS,
    { texto: "Nova proposta", destino: "/propostas/nova" },
    { texto: "Usuários", destino: "/usuarios" },
    { texto: "Configurações", destino: "/configuracoes" },
  ],
};

const NOME_PAPEL: Record<Papel, string> = {
  comum: "Comum",
  admin: "Admin",
  super_admin: "Super admin",
};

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
            Sua sessão fica guardada neste navegador.
          </p>
          <p className="papel-usuario">
            Seu perfil: <strong>{NOME_PAPEL[usuario.papel]}</strong>
          </p>
          <p className="aviso-sessao">
            Sua sessão usa um token de acesso para consultar as rotas protegidas
            da API.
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

type PaginaRestritaProps = {
  usuario: Usuario | null;
  carregandoSessao: boolean;
  papeisPermitidos: Papel[];
  titulo: string;
  descricao: string;
  children?: ReactNode;
};

function PaginaRestrita({
  usuario,
  carregandoSessao,
  papeisPermitidos,
  titulo,
  descricao,
  children,
}: PaginaRestritaProps) {
  if (carregandoSessao) {
    return (
      <section className="boas-vindas" role="status">
        Carregando sessão...
      </section>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (!papeisPermitidos.includes(usuario.papel)) {
    return (
      <section className="boas-vindas" aria-labelledby="titulo-sem-permissao">
        <p className="sobretitulo">Acesso restrito</p>
        <h1 id="titulo-sem-permissao">Sem permissão</h1>
        <p className="descricao">
          Seu perfil ({NOME_PAPEL[usuario.papel]}) não pode acessar esta área.
        </p>
        <Link className="botao" to="/">
          Voltar ao início
        </Link>
      </section>
    );
  }

  if (children) {
    return children;
  }

  return (
    <section className="boas-vindas" aria-labelledby="titulo-pagina">
      <p className="sobretitulo">Área do sistema</p>
      <h1 id="titulo-pagina">{titulo}</h1>
      <p className="descricao">{descricao}</p>
      <p className="aviso-sessao">O conteúdo desta página será adicionado depois.</p>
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
  const [carregandoSessao, setCarregandoSessao] = useState(true);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE_USUARIO);
      const token = localStorage.getItem(CHAVE_TOKEN);
      if (salvo === null && token === null) {
        return;
      }

      if (salvo === null || token === null || token.trim() === "") {
        localStorage.removeItem(CHAVE_USUARIO);
        localStorage.removeItem(CHAVE_TOKEN);
        setAvisoSessao("Sua sessão precisa ser renovada. Entre novamente.");
        return;
      }

      const recuperado: unknown = JSON.parse(salvo);
      if (!ehUsuario(recuperado)) {
        localStorage.removeItem(CHAVE_USUARIO);
        localStorage.removeItem(CHAVE_TOKEN);
        setAvisoSessao("Os dados salvos não são válidos. Entre novamente.");
        return;
      }

      setUsuario(recuperado);
    } catch {
      setAvisoSessao("Não foi possível carregar os dados salvos da sessão.");
    } finally {
      setCarregandoSessao(false);
    }
  }, []);

  function entrar(sessao: Sessao) {
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(sessao.usuario));
    localStorage.setItem(CHAVE_TOKEN, sessao.access_token);
    setUsuario(sessao.usuario);
    setAvisoSessao(null);
  }

  function sair() {
    localStorage.removeItem(CHAVE_USUARIO);
    localStorage.removeItem(CHAVE_TOKEN);
    setUsuario(null);
  }

  function atualizarUsuarioNaSessao(usuarioAtualizado: Usuario) {
    if (usuario?.id !== usuarioAtualizado.id) {
      return;
    }

    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuarioAtualizado));
    setUsuario(usuarioAtualizado);
  }

  return (
    <BrowserRouter>
      <div className="pagina">
        <header className="cabecalho">
          <Link className="marca" to="/">
            Propostas
          </Link>
          <nav aria-label="Navegação principal">
            {carregandoSessao ? (
              <span className="texto-navegacao">Carregando...</span>
            ) : usuario ? (
              <>
                <Link className="link-navegacao" to="/">
                  Início
                </Link>
                {MENU_POR_PAPEL[usuario.papel].map((item) => (
                  <Link
                    className="link-navegacao"
                    key={item.destino}
                    to={item.destino}
                  >
                    {item.texto}
                  </Link>
                ))}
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
            <Route
              path="/propostas"
              element={
                <PaginaRestrita
                  usuario={usuario}
                  carregandoSessao={carregandoSessao}
                  papeisPermitidos={PAPEIS_TODOS}
                  titulo="Propostas"
                  descricao="Aqui ficará a lista de propostas."
                >
                  <ListaPropostas
                    podeEditar={
                      usuario !== null && PAPEIS_ADMIN.includes(usuario.papel)
                    }
                  />
                </PaginaRestrita>
              }
            />
            <Route
              path="/classificacao"
              element={
                <PaginaRestrita
                  usuario={usuario}
                  carregandoSessao={carregandoSessao}
                  papeisPermitidos={PAPEIS_TODOS}
                  titulo="Classificação"
                  descricao="Aqui ficará a fila de propostas aprovadas e eliminadas."
                >
                  <Classificacao />
                </PaginaRestrita>
              }
            />
            <Route
              path="/graficos"
              element={
                <PaginaRestrita
                  usuario={usuario}
                  carregandoSessao={carregandoSessao}
                  papeisPermitidos={PAPEIS_TODOS}
                  titulo="Gráficos"
                  descricao="Compare os resultados das propostas."
                >
                  <Suspense
                    fallback={
                      <section className="boas-vindas" role="status">
                        Carregando gráficos...
                      </section>
                    }
                  >
                    <Graficos />
                  </Suspense>
                </PaginaRestrita>
              }
            />
            <Route
              path="/propostas/nova"
              element={
                <PaginaRestrita
                  usuario={usuario}
                  carregandoSessao={carregandoSessao}
                  papeisPermitidos={PAPEIS_ADMIN}
                  titulo="Nova proposta"
                  descricao="Aqui ficará o formulário para cadastrar propostas."
                >
                  <NovaProposta />
                </PaginaRestrita>
              }
            />
            <Route
              path="/propostas/:propostaId/editar"
              element={
                <PaginaRestrita
                  usuario={usuario}
                  carregandoSessao={carregandoSessao}
                  papeisPermitidos={PAPEIS_ADMIN}
                  titulo="Editar proposta"
                  descricao="Altere os dados de uma proposta existente."
                >
                  <EditarProposta />
                </PaginaRestrita>
              }
            />
            <Route
              path="/usuarios"
              element={
                <PaginaRestrita
                  usuario={usuario}
                  carregandoSessao={carregandoSessao}
                  papeisPermitidos={PAPEIS_SUPER_ADMIN}
                  titulo="Usuários"
                  descricao="Gerencie as contas e os papéis de acesso."
                >
                  <Usuarios
                    usuarioIdAtual={usuario?.id ?? 0}
                    aoAtualizarUsuario={atualizarUsuarioNaSessao}
                  />
                </PaginaRestrita>
              }
            />
            <Route
              path="/configuracoes"
              element={
                <PaginaRestrita
                  usuario={usuario}
                  carregandoSessao={carregandoSessao}
                  papeisPermitidos={PAPEIS_SUPER_ADMIN}
                  titulo="Configurações"
                  descricao="Gerencie os limites usados na classificação."
                >
                  <Configuracoes />
                </PaginaRestrita>
              }
            />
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
