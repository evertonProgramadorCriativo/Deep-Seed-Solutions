import { render, screen } from "@testing-library/react";
import { buscarGet } from "../src/api";
import Graficos from "../src/Graficos";

jest.mock("../src/api", () => ({
  buscarGet: jest.fn(),
}));

jest.mock("recharts", () => ({
  Bar: () => null,
  BarChart: () => null,
  CartesianGrid: () => null,
  ResponsiveContainer: () => null,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

const buscarGetMock = jest.mocked(buscarGet);

function criarProposta(codigo: string, id: number) {
  return {
    id,
    codigo,
    fornecedor: `Fornecedor ${codigo}`,
    custo_reais: 1000,
    prazo_dias_uteis: 3,
    pessoas: 20,
  };
}

function criarResultadoClassificacao() {
  return {
    limite_custo: "3000.00",
    limite_prazo: 5,
    aprovadas: ["A", "B", "F", "G"].map((codigo, indice) =>
      criarProposta(codigo, indice + 1),
    ),
    eliminadas: ["C", "D", "E"].map((codigo, indice) => ({
      proposta: criarProposta(codigo, indice + 5),
      motivos: ["Não atende aos limites."],
    })),
  };
}

describe("Gráficos", () => {
  it("mostra as contagens aprovadas e eliminadas recebidas da API", async () => {
    buscarGetMock.mockResolvedValue(criarResultadoClassificacao());

    render(<Graficos />);

    expect(await screen.findByText("4")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(buscarGetMock).toHaveBeenCalledWith("/classificacao");
    expect(
      screen.getByRole("img", {
        name: "Propostas aprovadas: 4; propostas eliminadas: 3.",
      }),
    ).toBeInTheDocument();
  });

  it("mostra erro quando a API retorna dados inválidos", async () => {
    buscarGetMock.mockResolvedValue({
      limite_custo: 3000,
      limite_prazo: 5,
      aprovadas: ["inválida"],
      eliminadas: [],
    });

    render(<Graficos />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "A resposta da API contém dados inválidos.",
    );
  });

  it("mostra erro de comunicação quando a chamada falha", async () => {
    buscarGetMock.mockRejectedValue(new Error("API indisponível."));

    render(<Graficos />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "API indisponível.",
    );
  });
});
