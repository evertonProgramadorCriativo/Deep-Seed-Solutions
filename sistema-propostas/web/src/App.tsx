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
import { buscarGet, CHAVE_TOKEN } from "./api";
import { ehUsuario, type Papel, type Sessao, type Usuario } from "./tipos";
import {
  ehResultadoClassificacao,
  type ResultadoClassificacao,
} from "./tiposClassificacao";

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
  const [resultado, setResultado] =
    useState<ResultadoClassificacao | null>(null);
  const [carregandoResumo, setCarregandoResumo] = useState(true);
  const [erroResumo, setErroResumo] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    if (!usuario) {
      setResultado(null);
      setCarregandoResumo(false);
      return () => {
        ativo = false;
      };
    }

    async function carregarResumo() {
      setCarregandoResumo(true);
      setErroResumo(null);

      try {
        const resposta = await buscarGet("/classificacao");
        if (!ehResultadoClassificacao(resposta)) {
          throw new Error("A resposta da API contém dados inválidos.");
        }

        if (ativo) {
          setResultado(resposta);
        }
      } catch (falha) {
        if (ativo) {
          setErroResumo(
            falha instanceof Error
              ? falha.message
              : "Não foi possível carregar o resumo.",
          );
        }
      } finally {
        if (ativo) {
          setCarregandoResumo(false);
        }
      }
    }

    void carregarResumo();
    return () => {
      ativo = false;
    };
  }, [usuario]);

  const totalPropostas = resultado
    ? resultado.aprovadas.length + resultado.eliminadas.length
    : 0;
  const percentualAprovadas =
    resultado && totalPropostas > 0
      ? Math.round((resultado.aprovadas.length / totalPropostas) * 100)
      : 0;
  const percentualEliminadas =
    totalPropostas > 0 ? 100 - percentualAprovadas : 0;

  const cartoes = [
    {
      destino: "/propostas",
      icone: "▤",
      titulo: "Propostas",
      descricao: "Consulte fornecedores, valores e prazos em um só lugar.",
      acao: "Ver propostas",
    },
    {
      destino: "/classificacao",
      icone: "⇄",
      titulo: "Classificação",
      descricao: "Veja quais propostas atendem aos limites definidos.",
      acao: "Conferir classificação",
    },
    {
      destino: "/graficos",
      icone: "▥",
      titulo: "Gráficos",
      descricao: "Compare os resultados e acompanhe os indicadores.",
      acao: "Abrir gráficos",
    },
    ...(usuario && PAPEIS_ADMIN.includes(usuario.papel)
      ? [
          {
            destino: "/propostas/nova",
            icone: "+",
            titulo: "Nova proposta",
            descricao: "Cadastre uma proposta de fornecedor.",
            acao: "Cadastrar proposta",
          },
        ]
      : []),
    ...(usuario?.papel === "super_admin"
      ? [
          {
            destino: "/usuarios",
            icone: "♙",
            titulo: "Usuários",
            descricao: "Consulte contas e gerencie os papéis de acesso.",
            acao: "Gerenciar usuários",
          },
          {
            destino: "/configuracoes",
            icone: "⚙",
            titulo: "Configurações",
            descricao: "Ajuste os limites usados na classificação.",
            acao: "Configurar limites",
          },
        ]
      : []),
  ];

  return (
    <div className="inicio-dashboard">
      <section className="inicio-hero" aria-labelledby="titulo-inicio">
        <div className="inicio-hero-conteudo">
          <p className="sobretitulo">Sistema de propostas</p>
          <h1 id="titulo-inicio">
            {usuario
              ? `Olá, ${usuario.nome}.`
              : "Organize propostas. Decida com confiança."}
          </h1>
          <p className="descricao">
            Compare fornecedores, acompanhe resultados e mantenha tudo em um só
            lugar.
          </p>
          {usuario ? (
            <div className="inicio-identidade">
              <span className="papel-usuario">
                Seu perfil: <strong>{NOME_PAPEL[usuario.papel]}</strong>
              </span>
              <span className="sessao-ativa">Sessão ativa</span>
            </div>
          ) : (
            <div className="inicio-acoes">
              <Link className="botao" to="/login">
                Entrar
              </Link>
              <Link className="botao-secundario" to="/cadastro">
                Criar uma conta
              </Link>
            </div>
          )}
          {usuario && (
            <p className="inicio-nota-sessao">
              Sua sessão fica guardada neste navegador e usa um token para
              acessar as áreas protegidas.
            </p>
          )}
          {avisoSessao && (
            <p className="mensagem erro" role="alert">
              {avisoSessao}
            </p>
          )}
        </div>

        <aside
          className="inicio-resumo"
          aria-labelledby="titulo-resumo-classificacao"
          aria-busy={carregandoResumo}
        >
          <div className="inicio-resumo-cabecalho">
            <div>
              <p className="inicio-resumo-etiqueta">Visão geral</p>
              <h2 id="titulo-resumo-classificacao">Classificação</h2>
            </div>
            <span className="inicio-resumo-icone" aria-hidden="true">
              ✦
            </span>
          </div>
          {!usuario ? (
            <p className="inicio-resumo-mensagem">
              Entre para consultar os resultados das propostas.
            </p>
          ) : carregandoResumo ? (
            <p className="inicio-resumo-mensagem" role="status">
              Carregando resumo...
            </p>
          ) : erroResumo ? (
            <p className="inicio-resumo-erro" role="alert">
              {erroResumo}
            </p>
          ) : resultado ? (
            <>
              <div className="inicio-metricas">
                <div>
                  <span className="inicio-metrica-ponto aprovada" />
                  <span>Aprovadas</span>
                  <strong>{resultado.aprovadas.length}</strong>
                </div>
                <div>
                  <span className="inicio-metrica-ponto eliminada" />
                  <span>Eliminadas</span>
                  <strong>{resultado.eliminadas.length}</strong>
                </div>
              </div>
              <div
                className="inicio-barra-resumo"
                role="img"
                aria-label={`${percentualAprovadas}% aprovadas e ${percentualEliminadas}% eliminadas`}
              >
                <span
                  className="inicio-barra-aprovadas"
                  style={{ width: `${percentualAprovadas}%` }}
                />
                <span
                  className="inicio-barra-eliminadas"
                  style={{ width: `${percentualEliminadas}%` }}
                />
              </div>
              <p className="inicio-resumo-total">
                {totalPropostas} propostas analisadas
              </p>
            </>
          ) : null}
          <Link className="inicio-link-resumo" to="/graficos">
            Ver análise completa <span aria-hidden="true">→</span>
          </Link>
        </aside>
      </section>

      <section className="inicio-atalhos" aria-labelledby="titulo-atalhos">
        <div className="inicio-secao-cabecalho">
          <div>
            <p className="sobretitulo">Tudo o que você precisa</p>
            <h2 id="titulo-atalhos">Acesse suas áreas</h2>
          </div>
          <span className="inicio-secao-dica">
            {usuario ? "Atalhos do seu perfil" : "Conheça o sistema"}
          </span>
        </div>
        <div className="inicio-grade-cartoes">
          {cartoes.map((cartao, indice) => (
            <Link
              className="inicio-cartao"
              key={cartao.destino}
              to={cartao.destino}
              style={{ animationDelay: `${indice * 70}ms` }}
            >
              <span className="inicio-cartao-icone" aria-hidden="true">
                {cartao.icone}
              </span>
              <h3>{cartao.titulo}</h3>
              <p>{cartao.descricao}</p>
              {cartao.destino === "/graficos" && resultado && (
                <span className="inicio-cartao-dados">
                  {resultado.aprovadas.length} aprovadas ·{" "}
                  {resultado.eliminadas.length} eliminadas
                </span>
              )}
              <span className="inicio-cartao-link">
                {cartao.acao} <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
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
        <a className="pular-conteudo" href="#conteudo-principal">
          Ir para o conteúdo
        </a>
        <div className="faixa-superior">
          <div className="faixa-superior-conteudo">
            <span>Gestão simples para decisões melhores</span>
            <a href="http://localhost:3000/saude">
              <span className="indicador-api" aria-hidden="true">
                ↗
              </span>
              Ver status da API
            </a>
          </div>
        </div>
        <header className="cabecalho">
          <Link className="marca" to="/" aria-label="Propostas, página inicial">
            <span className="marca-simbolo" aria-hidden="true">
              P
            </span>
            <span className="marca-texto">
              <strong>Propostas</strong>
              <small>gestão inteligente</small>
            </span>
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
                <button
                  className="botao-sair"
                  type="button"
                  onClick={sair}
                  aria-label="Sair da conta"
                >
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

        <main id="conteudo-principal">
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
          <div className="rodape-conteudo">
            <div className="rodape-marca">
              <Link className="marca" to="/">
                <span className="marca-simbolo" aria-hidden="true">
                  P
                </span>
                <span className="marca-texto">
                  <strong>Propostas</strong>
                  <small>gestão inteligente</small>
                </span>
              </Link>
              <p>
                Compare propostas, acompanhe resultados e escolha com clareza.
              </p>
            </div>
            <div className="rodape-grupo">
              <h2>Atalhos</h2>
              <Link to="/propostas">Propostas</Link>
              <Link to="/classificacao">Classificação</Link>
              <Link to="/graficos">Gráficos</Link>
            </div>
            {usuario && (
              <div className="rodape-grupo">
                <h2>Minha conta</h2>
                {MENU_POR_PAPEL[usuario.papel]
                  .filter((item) =>
                    ["/propostas/nova", "/usuarios", "/configuracoes"].includes(
                      item.destino,
                    ),
                  )
                  .map((item) => (
                    <Link key={item.destino} to={item.destino}>
                      {item.texto}
                    </Link>
                  ))}
              </div>
            )}
            <div className="rodape-grupo">
              <h2>Ajuda</h2>
              <a href="http://localhost:3000/saude">Status da API</a>
              {!usuario && <Link to="/login">Entrar na conta</Link>}
            </div>
          </div>
          <div className="rodape-final">
            <span>Projeto de estudo · dados de demonstração</span>
            <span>© {new Date().getFullYear()} Sistema de propostas</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
