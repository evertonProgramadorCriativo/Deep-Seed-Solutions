import unittest
from decimal import Decimal

from classificar import carregar_propostas, motivos_de_exclusao, ordenar, separar


class TestClassificacao(unittest.TestCase):
    def test_fila_dos_dados_de_demonstracao(self):
        aprovadas, eliminadas = separar(carregar_propostas())

        self.assertEqual(
            [proposta["id"] for proposta in ordenar(aprovadas)],
            ["A", "B", "F", "G"],
        )
        self.assertEqual(
            [item["proposta"]["id"] for item in eliminadas],
            ["C", "D", "E"],
        )

    def test_limites_exatos_sao_aprovados(self):
        proposta = {
            "id": "T1",
            "custo_reais": 3000,
            "prazo_dias_uteis": 5,
            "pessoas": 10,
        }

        self.assertEqual(motivos_de_exclusao(proposta), [])

    def test_limites_da_configuracao_sao_aplicados(self):
        proposta = {
            "id": "T2",
            "custo_reais": Decimal("2500"),
            "prazo_dias_uteis": 4,
            "pessoas": 10,
        }

        self.assertEqual(
            motivos_de_exclusao(
                proposta,
                limite_custo=Decimal("2400"),
                limite_prazo=3,
            ),
            [
                "custo acima do limite (2500 > 2400)",
                "prazo acima do limite (4 > 3)",
            ],
        )

    def test_dado_ausente_impede_verificacao_dos_limites(self):
        proposta = {
            "id": "T3",
            "custo_reais": 4000,
            "prazo_dias_uteis": None,
            "pessoas": 10,
        }

        self.assertEqual(
            motivos_de_exclusao(proposta),
            ["faltou prazo_dias_uteis"],
        )


if __name__ == "__main__":
    unittest.main()
