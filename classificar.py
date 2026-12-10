import json
from pathlib import Path

# campos que serão usados para classificar as propostas

CAMPOS = ["custo_reais", "prazo_dias_uteis", "pessoas"]

# limites de custo e prazo para classificar as propostas
LIMITE_CUSTO = 3000
LIMITE_PRAZO = 5

def carregar_propostas():
    # achar o propostas.json na mesma pasta deste programa
    caminho = Path(__file__).parent / "propostas.json"

    # ler o conteúdo e devolver a lista de propostas
    with open(caminho, encoding="utf-8") as arquivo:
        return json.load(arquivo)

# excluir propostas que estão vazias ou incompletas
def motivos_de_exclusao(proposta):
    motivos = []  # lista vazia de motivos de exclusão

    # verificar se algum campo está vazio
    # se estiver, adicionar o motivo à lista de motivos
    for campo in CAMPOS: 
        # Se esse campo estiver em branco
        # Escrever "faltou tal campo" na prancheta
        if proposta[campo] is None:
            motivos.append(f"faltou {campo}")
            # P5: se faltou algum dado, nem testa os limites
    if motivos:
        return motivos

    # Se o custo está acima do limite , adicionar o motivo à lista de motivos
    if proposta["custo_reais"] > LIMITE_CUSTO:
        motivos.append(
            f"custo acima do limite ({proposta['custo_reais']} > {LIMITE_CUSTO})"
        )

    # Se o prazo está acima do limite ,adicionar o motivo à lista de motivos
    if proposta["prazo_dias_uteis"] > LIMITE_PRAZO:
        motivos.append(
            f"prazo acima do limite ({proposta['prazo_dias_uteis']} > {LIMITE_PRAZO})"
        )    

    return motivos    

# separar as propostas em aprovadas e eliminadas
def separar(propostas):
    aprovadas = []
    eliminadas = []

    # lendo todas as propostas, separando as aprovadas das eliminadas
    for proposta in propostas:
        motivos = motivos_de_exclusao(proposta)

        if not motivos:
            aprovadas.append(proposta)
        else:
            eliminadas.append({"proposta": proposta, "motivos": motivos})

    return aprovadas, eliminadas

def main():
    propostas = carregar_propostas()
    # separar as propostas em aprovadas e eliminadas , são duas listas Arrays
    aprovadas, eliminadas = separar(propostas)
    print(" ")
    print("Aprovadas:")
    print(" ")
    # listar as propostas aprovadas
    for proposta in aprovadas:
        print(" ", proposta["id"])

    print("Eliminadas:")
    print(" ")
    for item in eliminadas:
        print(" ", item["proposta"]["id"], item["motivos"])
main()