type Proposta = {
  id: string;
  custo_reais: number;
  prazo_dias_uteis: number | null;
  pessoas: number;
};

const propostas: Proposta[] = [
  { id: "A", custo_reais: 2400, prazo_dias_uteis: 4, pessoas: 60 },
  { id: "B", custo_reais: 2500, prazo_dias_uteis: 3, pessoas: 60 },
  { id: "C", custo_reais: 3100, prazo_dias_uteis: 2, pessoas: 90 },
  { id: "D", custo_reais: 2200, prazo_dias_uteis: null, pessoas: 80 },
  { id: "E", custo_reais: 1800, prazo_dias_uteis: 6, pessoas: 70 },
  { id: "F", custo_reais: 3000, prazo_dias_uteis: 5, pessoas: 50 },
  { id: "G", custo_reais: 0, prazo_dias_uteis: 5, pessoas: 20 },
];

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function ListaPropostas() {
  return (
    <section className="cartao-propostas" aria-labelledby="titulo-propostas">
      <p className="sobretitulo">Área do sistema</p>
      <h1 id="titulo-propostas">Propostas</h1>
      <p className="descricao">
        Lista de demonstração baseada nas propostas do projeto.
      </p>
      <div className="tabela-propostas-wrapper">
        <table className="tabela-propostas">
          <caption>Propostas cadastradas para demonstração</caption>
          <thead>
            <tr>
              <th scope="col">Código</th>
              <th scope="col">Custo</th>
              <th scope="col">Prazo</th>
              <th scope="col">Pessoas</th>
            </tr>
          </thead>
          <tbody>
            {propostas.map((proposta) => (
              <tr key={proposta.id}>
                <th scope="row">{proposta.id}</th>
                <td>{formatadorMoeda.format(proposta.custo_reais)}</td>
                <td>
                  {proposta.prazo_dias_uteis === null
                    ? "Não informado"
                    : `${proposta.prazo_dias_uteis} dias úteis`}
                </td>
                <td>{proposta.pessoas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="aviso-sessao">
        Estes dados estão escritos no front-end. A página ainda não consulta o
        banco de dados.
      </p>
    </section>
  );
}

export default ListaPropostas;
