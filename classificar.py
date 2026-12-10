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

# 1º critério (-p["pessoas"]): O sinal de menos inverte os números para que o maior número de pessoas fique no topo (ex: -90 vem antes de -60).

# 2º critério (p["custo_reais"]): Se empatar em pessoas, vence o menor custo.

 #3º critério (p["id"]): Se empatar nos dois primeiros, ordena por ordem alfabética (A → Z).
def ordenar(aprovadas):

    return sorted(
        aprovadas,
        key=lambda p: (-p["pessoas"], p["custo_reais"], p["id"]),
    )

def imprimir(aprovadas, eliminadas):
    #  fila das aprovadas
    print("Propostas aprovadas (em ordem):")
    for posicao, proposta in enumerate(aprovadas, start=1):
        print(
            f"{posicao}. {proposta['id']} | "
            f"custo: R$ {proposta['custo_reais']} | "
            f"prazo: {proposta['prazo_dias_uteis']} dias úteis | "
            f"pessoas: {proposta['pessoas']}"
        )

    print()

    # Filas eliminadas com o motivo
    print("Propostas fora:")
    for item in eliminadas:
        proposta = item["proposta"]
        texto_motivos = "; ".join(item["motivos"])
        print(f"{proposta['id']} | {texto_motivos}")

def main():
    propostas = carregar_propostas()
    aprovadas, eliminadas = separar(propostas)
    aprovadas = ordenar(aprovadas)
    imprimir(aprovadas, eliminadas)
    propostas = carregar_propostas()
    aprovadas, eliminadas = separar(propostas)
    aprovadas = ordenar(aprovadas)

    print("Aprovadas:")
    for proposta in aprovadas:
        print(" ", proposta["id"], proposta["pessoas"], proposta["custo_reais"])

    print("Eliminadas:")
    for item in eliminadas:
        print(" ", item["proposta"]["id"], item["motivos"])
main()