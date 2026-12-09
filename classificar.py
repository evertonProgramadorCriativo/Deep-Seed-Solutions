import json
from pathlib import Path


def carregar_propostas():
    # achar o propostas.json na mesma pasta deste programa
    caminho = Path(__file__).parent / "propostas.json"

    # ler o conteúdo e devolver a lista de propostas
    with open(caminho, encoding="utf-8") as arquivo:
        return json.load(arquivo)


def main():
    # carregar as propostas do arquivo JSON
    propostas = carregar_propostas()
    print(" ")
    print(f"{len(propostas)} propostas lidas")
    print(" ")
    # imprimir as propostas em tabela
    for proposta in propostas:
        print(
            f"{proposta['id']} | {proposta['custo_reais']} | "
            f"{proposta['prazo_dias_uteis']} | {proposta['pessoas']}"
        )
    print(" ")
main()