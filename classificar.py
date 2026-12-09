import json
from pathlib import Path


def carregar_propostas():
    # achar o propostas.json na mesma pasta deste programa
    caminho = Path(__file__).parent / "propostas.json"

    # ler o conteúdo e devolver a lista de propostas
    with open(caminho, encoding="utf-8") as arquivo:
        return json.load(arquivo)


def main():
    propostas = carregar_propostas()
    print(f"{len(propostas)} propostas lidas")


main()