import { useEffect, useState } from "react";
import { buscarGet, enviarPut } from "./api";
import {
  ehListaUsuarios,
  ehUsuario,
  type Papel,
  type Usuario,
} from "./tipos";

const PAPEIS: Papel[] = ["comum", "admin", "super_admin"];
const NOME_PAPEL: Record<Papel, string> = {
  comum: "Comum",
  admin: "Admin",
  super_admin: "Super admin",
};

function ehPapel(valor: string): valor is Papel {
  return PAPEIS.some((papel) => papel === valor);
}

type UsuariosProps = {
  usuarioIdAtual: number;
  aoAtualizarUsuario: (usuario: Usuario) => void;
};

function Usuarios({ usuarioIdAtual, aoAtualizarUsuario }: UsuariosProps) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [listaCarregada, setListaCarregada] = useState(false);
  const [atualizandoId, setAtualizandoId] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregarUsuarios() {
      try {
        const resultado = await buscarGet("/usuarios");
        if (!ehListaUsuarios(resultado)) {
          throw new Error("A resposta da API contém dados inválidos.");
        }

        if (ativo) {
          setUsuarios(resultado);
          setListaCarregada(true);
        }
      } catch (falha) {
        if (ativo) {
          setErro(
            falha instanceof Error
              ? falha.message
              : "Não foi possível carregar os usuários.",
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarUsuarios();
    return () => {
      ativo = false;
    };
  }, []);

  async function alterarPapel(usuario: Usuario, papel: Papel) {
    if (usuario.papel === papel) {
      return;
    }

    setAtualizandoId(usuario.id);
    setErro(null);
    setSucesso(null);

    try {
      const resultado = await enviarPut(`/usuarios/${usuario.id}/papel`, {
        papel,
      });
      if (!ehUsuario(resultado) || resultado.id !== usuario.id) {
        throw new Error("A resposta da API não contém os dados esperados.");
      }

      setUsuarios((atuais) =>
        atuais.map((item) => (item.id === resultado.id ? resultado : item)),
      );
      if (resultado.id === usuarioIdAtual) {
        aoAtualizarUsuario(resultado);
      }
      setSucesso(
        `Papel de ${resultado.nome} atualizado para ${NOME_PAPEL[resultado.papel]}.`,
      );
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível alterar o papel do usuário.",
      );
    } finally {
      setAtualizandoId(null);
    }
  }

  if (carregando) {
    return (
      <section className="cartao-propostas" role="status">
        Carregando usuários...
      </section>
    );
  }

  if (!listaCarregada) {
    return (
      <section className="cartao-propostas" aria-labelledby="titulo-usuarios">
        <p className="sobretitulo">Administração</p>
        <h1 id="titulo-usuarios">Usuários indisponíveis</h1>
        <p className="mensagem erro" role="alert">
          {erro ?? "Não foi possível carregar os usuários."}
        </p>
        <p className="descricao">
          Confira sua permissão e se a API está disponível; depois recarregue a
          página.
        </p>
      </section>
    );
  }

  return (
    <section className="cartao-propostas" aria-labelledby="titulo-usuarios">
      <p className="sobretitulo">Administração</p>
      <h1 id="titulo-usuarios">Usuários</h1>
      <p className="descricao">
        Consulte as contas e altere o papel de cada usuário. O sistema impede
        rebaixar o último super admin.
      </p>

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
      {usuarios.length === 0 ? (
        <p>Nenhum usuário cadastrado.</p>
      ) : (
        <div className="tabela-propostas-wrapper">
          <table className="tabela-propostas">
            <caption>Usuários cadastrados</caption>
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">E-mail</th>
                <th scope="col">Papel</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario.id}>
                  <th scope="row">{usuario.nome}</th>
                  <td>{usuario.email}</td>
                  <td>
                    <select
                      aria-label={`Papel de ${usuario.nome}`}
                      value={usuario.papel}
                      disabled={atualizandoId !== null}
                      onChange={(evento) => {
                        const papel = evento.currentTarget.value;
                        if (ehPapel(papel)) {
                          void alterarPapel(usuario, papel);
                        }
                      }}
                    >
                      {PAPEIS.map((papel) => (
                        <option key={papel} value={papel}>
                          {NOME_PAPEL[papel]}
                        </option>
                      ))}
                    </select>
                    {atualizandoId === usuario.id && (
                      <span role="status"> Salvando...</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Usuarios;
