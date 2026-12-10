import os
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import Literal

import bcrypt
import jwt
import psycopg
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from classificar import ordenar, separar
from jwt.exceptions import InvalidTokenError
from psycopg.rows import dict_row
from pydantic import BaseModel, EmailStr, Field, field_validator

app = FastAPI(title="Sistema de propostas")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
)
DATABASE_URL = os.environ["DATABASE_URL"]
JWT_SECRET = os.environ["JWT_SECRET"]
if len(JWT_SECRET.encode("utf-8")) < 32:
    raise RuntimeError("JWT_SECRET deve conter pelo menos 32 bytes.")

TOKEN_VALIDO_POR = timedelta(hours=8)
esquema_bearer = HTTPBearer(auto_error=False)


def validar_tamanho_senha(valor: str) -> str:
    if len(valor.encode("utf-8")) > 72:
        raise ValueError("A senha deve ter no máximo 72 bytes.")
    return valor


class DadosCadastro(BaseModel):
    nome: str = Field(min_length=1, max_length=200)
    email: EmailStr = Field(max_length=320)
    senha: str = Field(min_length=8)

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, valor: str) -> str:
        nome = valor.strip()
        if not nome:
            raise ValueError("O nome não pode ficar vazio.")
        return nome

    @field_validator("senha")
    @classmethod
    def validar_tamanho_senha(cls, valor: str) -> str:
        return validar_tamanho_senha(valor)


class DadosLogin(BaseModel):
    email: EmailStr = Field(max_length=320)
    senha: str = Field(min_length=8)

    @field_validator("senha")
    @classmethod
    def validar_tamanho_senha(cls, valor: str) -> str:
        return validar_tamanho_senha(valor)


class UsuarioCriado(BaseModel):
    id: int
    nome: str
    email: EmailStr
    papel: str


class SessaoAutenticada(BaseModel):
    access_token: str
    token_type: str
    usuario: UsuarioCriado


class PropostaPublica(BaseModel):
    id: int
    codigo: str
    fornecedor: str
    custo_reais: Decimal | None
    prazo_dias_uteis: int | None
    pessoas: int | None


class ConfiguracaoPublica(BaseModel):
    limite_custo: Decimal
    limite_prazo: int


class DadosConfiguracao(BaseModel):
    limite_custo: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    limite_prazo: int = Field(ge=0)


class DadosPapel(BaseModel):
    papel: Literal["comum", "admin", "super_admin"]


class CamposProposta(BaseModel):
    fornecedor: str = Field(min_length=1, max_length=200)
    custo_reais: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=12,
        decimal_places=2,
    )
    prazo_dias_uteis: int | None = Field(default=None, ge=0)
    pessoas: int | None = Field(default=None, ge=0)

    @field_validator("fornecedor")
    @classmethod
    def validar_fornecedor(cls, valor: str) -> str:
        fornecedor = valor.strip()
        if not fornecedor:
            raise ValueError("O fornecedor não pode ficar vazio.")
        return fornecedor


class DadosProposta(CamposProposta):
    codigo: str = Field(min_length=1, max_length=50)

    @field_validator("codigo")
    @classmethod
    def normalizar_codigo(cls, valor: str) -> str:
        codigo = valor.strip().upper()
        if not codigo:
            raise ValueError("O código não pode ficar vazio.")
        return codigo


class DadosEdicaoProposta(CamposProposta):
    pass


class PropostaEliminada(BaseModel):
    proposta: PropostaPublica
    motivos: list[str]


class ResultadoClassificacao(BaseModel):
    limite_custo: Decimal
    limite_prazo: int
    aprovadas: list[PropostaPublica]
    eliminadas: list[PropostaEliminada]


def criar_token_acesso(usuario_id: int) -> str:
    payload = {
        "sub": str(usuario_id),
        "exp": datetime.now(timezone.utc) + TOKEN_VALIDO_POR,
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def erro_autenticacao() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Autenticação necessária ou token inválido.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def obter_usuario_atual(
    credenciais: HTTPAuthorizationCredentials | None = Depends(esquema_bearer),
) -> UsuarioCriado:
    if credenciais is None or credenciais.scheme.lower() != "bearer":
        raise erro_autenticacao()

    try:
        payload = jwt.decode(
            credenciais.credentials,
            JWT_SECRET,
            algorithms=["HS256"],
        )
        identificador = payload.get("sub")
        if not isinstance(identificador, str):
            raise InvalidTokenError("Identificador de usuário inválido.")
        usuario_id = int(identificador)
        if usuario_id <= 0:
            raise InvalidTokenError("Identificador de usuário inválido.")
    except (InvalidTokenError, TypeError, ValueError) as erro:
        raise erro_autenticacao() from erro

    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    SELECT id, nome, email, papel
                    FROM usuarios
                    WHERE id = %s
                    """,
                    (usuario_id,),
                )
                usuario = cursor.fetchone()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro

    if usuario is None:
        raise erro_autenticacao()

    return UsuarioCriado(**usuario)


def exigir_admin(
    usuario: UsuarioCriado = Depends(obter_usuario_atual),
) -> UsuarioCriado:
    if usuario.papel not in {"admin", "super_admin"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Ação permitida somente para admin ou super admin.",
        )
    return usuario


def exigir_super_admin(
    usuario: UsuarioCriado = Depends(obter_usuario_atual),
) -> UsuarioCriado:
    if usuario.papel != "super_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Ação permitida somente para super admin.",
        )
    return usuario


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


@app.get("/configuracoes", response_model=ConfiguracaoPublica)
def buscar_configuracoes(
    _usuario: UsuarioCriado = Depends(exigir_super_admin),
):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    SELECT limite_custo, limite_prazo
                    FROM configuracoes
                    WHERE id = 1
                    """
                )
                configuracao = cursor.fetchone()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro

    if configuracao is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Configuração de limites não encontrada.",
        )

    return configuracao


@app.put("/configuracoes", response_model=ConfiguracaoPublica)
def atualizar_configuracoes(
    dados: DadosConfiguracao,
    _usuario: UsuarioCriado = Depends(exigir_super_admin),
):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    UPDATE configuracoes
                    SET limite_custo = %s,
                        limite_prazo = %s
                    WHERE id = 1
                    RETURNING limite_custo, limite_prazo
                    """,
                    (dados.limite_custo, dados.limite_prazo),
                )
                configuracao = cursor.fetchone()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro

    if configuracao is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Configuração de limites não encontrada.",
        )

    return configuracao


@app.get("/usuarios", response_model=list[UsuarioCriado])
def listar_usuarios(
    _usuario: UsuarioCriado = Depends(exigir_super_admin),
):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    SELECT id, nome, email, papel
                    FROM usuarios
                    ORDER BY nome, email
                    """
                )
                return cursor.fetchall()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro


@app.put("/usuarios/{usuario_id}/papel", response_model=UsuarioCriado)
def atualizar_papel_usuario(
    usuario_id: int,
    dados: DadosPapel,
    _usuario: UsuarioCriado = Depends(exigir_super_admin),
):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    SELECT id, papel
                    FROM usuarios
                    ORDER BY id
                    FOR UPDATE
                    """
                )
                usuarios = cursor.fetchall()
                usuario = next(
                    (item for item in usuarios if item["id"] == usuario_id),
                    None,
                )

                if usuario is None:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="Usuário não encontrado.",
                    )

                total_super_admins = sum(
                    item["papel"] == "super_admin" for item in usuarios
                )
                if (
                    usuario["papel"] == "super_admin"
                    and dados.papel != "super_admin"
                    and total_super_admins == 1
                ):
                    raise HTTPException(
                        status_code=status.HTTP_409_CONFLICT,
                        detail="Não é possível rebaixar o último super admin.",
                    )

                cursor.execute(
                    """
                    UPDATE usuarios
                    SET papel = %s
                    WHERE id = %s
                    RETURNING id, nome, email, papel
                    """,
                    (dados.papel, usuario_id),
                )
                usuario_atualizado = cursor.fetchone()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro

    return usuario_atualizado


@app.get("/propostas", response_model=list[PropostaPublica])
def listar_propostas(
    _usuario: UsuarioCriado = Depends(obter_usuario_atual),
):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    SELECT id, codigo, fornecedor, custo_reais,
                           prazo_dias_uteis, pessoas
                    FROM propostas
                    ORDER BY codigo
                    """
                )
                return cursor.fetchall()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro


@app.get("/propostas/{proposta_id}", response_model=PropostaPublica)
def buscar_proposta(
    proposta_id: int,
    _usuario: UsuarioCriado = Depends(obter_usuario_atual),
):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    SELECT id, codigo, fornecedor, custo_reais,
                           prazo_dias_uteis, pessoas
                    FROM propostas
                    WHERE id = %s
                    """,
                    (proposta_id,),
                )
                proposta = cursor.fetchone()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro

    if proposta is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Proposta não encontrada.",
        )

    return proposta


@app.put("/propostas/{proposta_id}", response_model=PropostaPublica)
def atualizar_proposta(
    proposta_id: int,
    dados: DadosEdicaoProposta,
    _usuario: UsuarioCriado = Depends(exigir_admin),
):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    UPDATE propostas
                    SET fornecedor = %s,
                        custo_reais = %s,
                        prazo_dias_uteis = %s,
                        pessoas = %s
                    WHERE id = %s
                    RETURNING id, codigo, fornecedor, custo_reais,
                              prazo_dias_uteis, pessoas
                    """,
                    (
                        dados.fornecedor,
                        dados.custo_reais,
                        dados.prazo_dias_uteis,
                        dados.pessoas,
                        proposta_id,
                    ),
                )
                proposta = cursor.fetchone()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro

    if proposta is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Proposta não encontrada.",
        )

    return proposta


@app.delete("/propostas/{proposta_id}", response_model=PropostaPublica)
def excluir_proposta(
    proposta_id: int,
    _usuario: UsuarioCriado = Depends(exigir_admin),
):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    DELETE FROM propostas
                    WHERE id = %s
                    RETURNING id, codigo, fornecedor, custo_reais,
                              prazo_dias_uteis, pessoas
                    """,
                    (proposta_id,),
                )
                proposta = cursor.fetchone()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro

    if proposta is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Proposta não encontrada.",
        )

    return proposta


@app.get("/classificacao", response_model=ResultadoClassificacao)
def classificar_propostas(
    _usuario: UsuarioCriado = Depends(obter_usuario_atual),
):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    SELECT limite_custo, limite_prazo
                    FROM configuracoes
                    WHERE id = 1
                    """
                )
                configuracao = cursor.fetchone()
                if configuracao is None:
                    raise HTTPException(
                        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                        detail="Configuração de limites não encontrada.",
                    )

                cursor.execute(
                    """
                    SELECT id, codigo, fornecedor, custo_reais,
                           prazo_dias_uteis, pessoas
                    FROM propostas
                    ORDER BY codigo
                    """
                )
                registros = cursor.fetchall()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro

    propostas = [
        {
            "id": registro["codigo"],
            "proposta_id": registro["id"],
            "fornecedor": registro["fornecedor"],
            "custo_reais": registro["custo_reais"],
            "prazo_dias_uteis": registro["prazo_dias_uteis"],
            "pessoas": registro["pessoas"],
        }
        for registro in registros
    ]
    aprovadas, eliminadas = separar(
        propostas,
        limite_custo=configuracao["limite_custo"],
        limite_prazo=configuracao["limite_prazo"],
    )
    aprovadas = ordenar(aprovadas)

    def serializar_proposta(proposta):
        return {
            "id": proposta["proposta_id"],
            "codigo": proposta["id"],
            "fornecedor": proposta["fornecedor"],
            "custo_reais": proposta["custo_reais"],
            "prazo_dias_uteis": proposta["prazo_dias_uteis"],
            "pessoas": proposta["pessoas"],
        }

    return {
        "limite_custo": configuracao["limite_custo"],
        "limite_prazo": configuracao["limite_prazo"],
        "aprovadas": [serializar_proposta(proposta) for proposta in aprovadas],
        "eliminadas": [
            {
                "proposta": serializar_proposta(item["proposta"]),
                "motivos": item["motivos"],
            }
            for item in eliminadas
        ],
    }


@app.post(
    "/propostas",
    status_code=status.HTTP_201_CREATED,
    response_model=PropostaPublica,
)
def criar_proposta(
    dados: DadosProposta,
    _usuario: UsuarioCriado = Depends(exigir_admin),
):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    INSERT INTO propostas (
                        codigo, fornecedor, custo_reais,
                        prazo_dias_uteis, pessoas
                    )
                    VALUES (%s, %s, %s, %s, %s)
                    RETURNING id, codigo, fornecedor, custo_reais,
                              prazo_dias_uteis, pessoas
                    """,
                    (
                        dados.codigo,
                        dados.fornecedor,
                        dados.custo_reais,
                        dados.prazo_dias_uteis,
                        dados.pessoas,
                    ),
                )
                return cursor.fetchone()
    except psycopg.errors.UniqueViolation as erro:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Já existe uma proposta com esse código.",
        ) from erro
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro


@app.post(
    "/cadastro",
    status_code=status.HTTP_201_CREATED,
    response_model=UsuarioCriado,
)
def cadastrar_usuario(dados: DadosCadastro):
    senha_hash = bcrypt.hashpw(
        dados.senha.encode("utf-8"),
        bcrypt.gensalt(),
    ).decode("ascii")

    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    INSERT INTO usuarios (nome, email, senha_hash)
                    VALUES (%s, %s, %s)
                    RETURNING id, nome, email, papel
                    """,
                    (dados.nome, str(dados.email).lower(), senha_hash),
                )
                return cursor.fetchone()
    except psycopg.errors.UniqueViolation as erro:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Já existe um cadastro com esse e-mail.",
        ) from erro
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro


@app.post("/login", response_model=SessaoAutenticada)
def autenticar_usuario(dados: DadosLogin):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conexao:
            with conexao.cursor(row_factory=dict_row) as cursor:
                cursor.execute(
                    """
                    SELECT id, nome, email, papel, senha_hash
                    FROM usuarios
                    WHERE email = %s
                    """,
                    (str(dados.email).lower(),),
                )
                usuario = cursor.fetchone()
    except psycopg.OperationalError as erro:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Banco de dados indisponível.",
        ) from erro

    senha_confere = usuario is not None and bcrypt.checkpw(
        dados.senha.encode("utf-8"),
        usuario["senha_hash"].encode("ascii"),
    )
    if not senha_confere:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail ou senha inválidos.",
        )

    return {
        "access_token": criar_token_acesso(usuario["id"]),
        "token_type": "bearer",
        "usuario": {
            "id": usuario["id"],
            "nome": usuario["nome"],
            "email": usuario["email"],
            "papel": usuario["papel"],
        },
    }
