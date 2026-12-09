# Classificador de Propostas

Desafio técnico de estágio da **Deep Seed Solutions** (vagas de Desenvolvimento de Software e de Inteligência Artificial).

Uma associação vai comprar material para uma oficina e recebeu **7 propostas** de fornecedores, escritas em texto. O projeto transforma esses textos em dados, aplica as regras do desafio e mostra **quais propostas passam e em que ordem**.

**Analogia:** é uma peneira com uma fila no final. Cada proposta passa pela peneira (as regras). Quem passa entra numa fila, ordenada por critérios. Quem não passa recebe uma etiqueta com o motivo.

---

## Arquivos do projeto

```
Everton_Eduardo/
├── propostas.json     os dados conferidos (7 propostas, com a fonte de cada valor)
├── classificar.py     o programa que aplica as regras e mostra o resultado
└── registro.txt       o diário do uso da IA (pedido, resposta, testes, explicação)
```

| Arquivo | O que faz | O que não faz |
|---|---|---|
| `propostas.json` | Guarda os dados | Não tem regras nem cálculos |
| `classificar.py` | Lê o JSON, aplica as regras, ordena, imprime | Não tem números de propostas escritos no código |
| `registro.txt` | Registra como a IA foi usada e conferida | Não guarda a resposta da IA já corrigida |

---

## Regras do desafio

1. Vale só a **versão final** de cada proposta. Versão preliminar não serve como fonte.
2. Um trecho complementar só vale se informar **exatamente** o dado procurado.
3. Dado não informado vira `null`. **Um zero escrito no texto é um valor**, não um dado faltante.
4. Proposta com `null` fica fora, por falta de dado.
5. Entre as completas, passam as que custam **até R$ 3.000** e entregam **em até 5 dias úteis** (os limites valem).
6. Ordem da fila: **mais pessoas atendidas**; empate: **mais barata**; novo empate: **código em ordem alfabética**.
7. Toda proposta eliminada mostra o motivo (o que faltou ou qual limite foi ultrapassado).

---

## Conceitos identificados

### Entrada, saída, regras e casos de borda

| Parte | Descrição |
|---|---|
| **Entrada** | Textos 01 a 09 do enunciado, transformados em `propostas.json` (`id`, `custo_reais`, `prazo_dias_uteis`, `pessoas`, `fontes`) |
| **Saída** | A fila das aprovadas (código, custo, prazo, pessoas) e a lista das eliminadas com o motivo |

**Casos de borda (as pegadinhas):**

| Pegadinha | Proposta | Cuidado |
|---|---|---|
| Duas versões do mesmo orçamento | B | Usar só o trecho 03 (final); o 02 é preliminar |
| Trecho que parece responder, mas não responde | D | O "2 dias" do trecho 06 é da nota fiscal, não da entrega, então o prazo é `null` |
| Valor escrito de outro jeito | A | "R$ 2,4 mil" vira 2400 |
| Exatamente no limite | F | R$ 3.000 e 5 dias passam (limite com "até") |
| Zero que é valor | G | Custo R$ 0 não é `null` |
| Estoura só um limite | C (custo), E (prazo) | O motivo cita qual limite |

### Conceitos de Python usados

| Conceito | Para que serve aqui | Cuidado |
|---|---|---|
| `json.load` | Ler o `propostas.json` | Abrir pelo caminho da pasta do script |
| Lista de dicionários | Cada proposta é uma "ficha" | Sem classes: são só 7 fichas |
| `None` | É o `null` do JSON | Testar com `is None`, para o zero da G não ser tratado como "faltou" |
| Constantes | `LIMITE_CUSTO = 3000`, `LIMITE_PRAZO = 5` | Limites num lugar só |
| Comparação | "Até" significa menor ou igual | `<=` / `>`; usar `<` derrubaria a F por engano |
| Lista de motivos | Junta todos os motivos de eliminação | Não parar no primeiro motivo |
| `sorted` com chave em trio | Pessoas (maior primeiro), custo, código | Não usar `reverse=True`, que inverteria também custo e código |
| Funções pequenas | Uma tarefa por função | Facilita testar e explicar |
| `f-string` | Imprimir o resultado | Só apresentação, sem regra |

---

## Passo a passo lógico

Cada passo tem um número (P1, P2...) e um verbo só. Os passos P3 a P8 se repetem para cada uma das 7 propostas.

| ID | Passo |
|---|---|
| P1 | Abrir o `propostas.json` que está na mesma pasta do programa |
| P2 | Ler o conteúdo e guardar a lista das propostas |
| P3 | Pegar uma proposta e criar uma lista de motivos, vazia |
| P4 | Anotar "faltou X" para cada dado que for `None` (custo, prazo ou pessoas) |
| P5 | Se há dado faltando, mandar a proposta para as eliminadas e passar para a próxima |
| P6 | Se o custo for maior que 3.000, anotar "custo acima do limite" |
| P7 | Se o prazo for maior que 5, anotar "prazo acima do limite" |
| P8 | Se a lista de motivos ficou vazia, mandar para as aprovadas; senão, para as eliminadas com os motivos |
| P9 | Ordenar as aprovadas: mais pessoas, depois menor custo, depois código |
| P10 | Imprimir as aprovadas (código, custo, prazo, pessoas) |
| P11 | Imprimir as eliminadas com o motivo de cada uma |

> **Interpretação adotada no P5:** o enunciado diz "entre as propostas **completas**", então proposta com dado faltando sai por falta de dado e não é testada nos limites.

### Mapa de montagem (passo → função → teste)

| Passo | Função em `classificar.py` | Teste |
|---|---|---|
| P1, P2 | `carregar_propostas` | T1, T7 |
| P3 a P7 | `motivos_de_exclusao` | T2, T3, T4 |
| P8 | `separar` | T6 |
| P9 | `ordenar` | T5 |
| P10, P11 | `imprimir` | T1 |

A função `main` chama as outras na ordem, e as constantes de limite ficam no topo do arquivo.

---

## Tecnologias usadas

| Tecnologia | Uso |
|---|---|
| **Python 3** | Linguagem do programa |
| **Módulo `json`** (já vem com o Python) | Leitura do `propostas.json` |
| **Uma IA de chat** | Extrair os dados dos textos (o nome e o pedido estão no `registro.txt`) |
| **VS Code** | Editor e terminal |

Não precisa instalar nada: o programa **não usa bibliotecas externas** e **não chama IA**. A IA só foi usada para extrair os dados, e cada valor foi conferido no texto original.

---

## Como rodar

1. Instale o **Python 3** (confira com `python --version`).
2. Abra a pasta do projeto no VS Code (**File > Open Folder**).
3. Abra o terminal (**Terminal > New Terminal**). Ele já abre na pasta certa.
4. Rode:

```bash
python classificar.py
```

No Windows, se o comando acima não funcionar:

```bash
py classificar.py
```

O `propostas.json` precisa estar **na mesma pasta** do `classificar.py`.

### Resultado esperado

Ao rodar, a saída deve mostrar:

**Aprovadas (na ordem):**

| Posição | Proposta | Custo | Prazo | Pessoas |
|---|---|---|---|---|
| 1 | A | R$ 2.400 | 4 dias úteis | 60 |
| 2 | B | R$ 2.500 | 3 dias úteis | 60 |
| 3 | F | R$ 3.000 | 5 dias úteis | 50 |
| 4 | G | R$ 0 | 5 dias úteis | 20 |

**Eliminadas:**

| Proposta | Motivo |
|---|---|
| C | Custo acima do limite (R$ 3.100 > R$ 3.000) |
| D | Faltou o prazo de entrega |
| E | Prazo acima do limite (6 > 5 dias úteis) |

A fica na frente de B porque as duas atendem 60 pessoas e A é mais barata.

---

## Como conferi os dados

1. A IA recebeu os textos e devolveu o JSON. A **primeira resposta** foi guardada sem alterações no `registro.txt`.
2. Comparei cada valor com o texto original e o número do trecho indicado como fonte.
3. Pontos que olhei com mais cuidado: a conversão de "R$ 2,4 mil" (A), o uso da versão final (B), o prazo que não existe na D e o custo zero da G.

## Testes sugeridos

| Teste | O que fazer | O que esperar |
|---|---|---|
| T1 | Rodar com o JSON conferido | Fila A, B, F, G; fora C, D, E |
| T2 | Olhar F, C e E | F passa no limite exato; C cai só por custo; E cai só por prazo |
| T3 | Olhar G | G aprovada, sem motivo de "faltou custo" |
| T4 | Olhar D | D fora por falta de prazo, sem citar limites |
| T5 | Duas propostas com mesmas pessoas e mesmo custo (JSON alterado) | Vem primeiro o código menor |
| T6 | Proposta com custo 4.000 e prazo 9 (JSON alterado) | Sai com dois motivos |
| T7 | Rodar de outra pasta | Funciona do mesmo jeito |

Os resultados dos testes executados (esperado × obtido) ficam no `registro.txt`.

---

## Autor

Everton Eduardo
