from fastapi import FastAPI

app = FastAPI(title="Sistema de propostas")


@app.get("/saude")
def verificar_saude():
    return {"status": "ok funcional", "servico": "api"}
