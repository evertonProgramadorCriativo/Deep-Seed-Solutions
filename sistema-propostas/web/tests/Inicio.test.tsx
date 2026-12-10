import { render, screen } from "@testing-library/react";
import { buscarGet } from "../src/api";
import App from "../src/App";

jest.mock("../src/api", () => ({
  CHAVE_TOKEN: "token",
  buscarGet: jest.fn(),
}));

const buscarGetMock = jest.mocked(buscarGet);

function criarProposta(id: number, codigo: string) {
  return {
    id,
    codigo,
    fornecedor: `Fornecedor ${codigo}`,
    custo_reais: 1000,
    prazo_dias_uteis: 3,
    pessoas: 20,
  };
}

describe("Página inicial", () => {
  beforeEach(() => {
    localStorage.setItem(
      "usuario",
      JSON.stringify({
        id: 1,
        nome: "Demo Super Admin",
        email: "demo@example.com",
        papel: "super_admin",
      }),
    );
    localStorage.setItem("token", "token-de-teste");
    buscarGetMock.mockResolvedValue({
      limite_custo: "3000.00",
      limite_prazo: 5,
      aprovadas: ["A", "B", "F", "G"].map((codigo, indice) =>
        criarProposta(indice + 1, codigo),
      ),
      eliminadas: [
        {
          proposta: criarProposta(5, "C"),
          motivos: ["Não atende aos limites."],
        },
        {
          proposta: criarProposta(6, "D"),
          motivos: ["Não atende aos limites."],
        },
        {
          proposta: criarProposta(7, "E"),
          motivos: ["Não atende aos limites."],
        },
      ],
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("mostra o resumo da classificação e os atalhos do super admin", async () => {
    render(<App />);

    expect(
      await screen.findByText("7 propostas analisadas"),
    ).toBeInTheDocument();
    expect(screen.getByText("4 aprovadas · 3 eliminadas")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Gerenciar usuários/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Configurar limites/ }),
    ).toBeInTheDocument();
    expect(buscarGetMock).toHaveBeenCalledWith("/classificacao");
  });
});
