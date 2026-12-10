import os

import psycopg
from fastapi import FastAPI
from fastapi import HTTPException

app = FastAPI(title="Sistema de propostas")
DATABASE_URL = os.environ["DATABASE_URL"]


@app.get("/saude")
def verificar_saude():
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            conexao.execute("SELECT 1")
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=503,
            detail="Banco de dados indisponível",
        ) from erro

    return {"status": "ok funcional", "servico": "api", "banco": "conectado"}
