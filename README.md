<div align="center">

<img src="frontend/public/favicon.png" alt="Logo Power Fit" width="96" />

# Power Fit

**Gestão de alunos e prescrição de treinos para Personal Trainers**

Projeto Prático — Desenvolvimento de Sistema Web

</div>

---

## Sumário

1. [Objetivo do projeto](#1-objetivo-do-projeto)
2. [Funcionalidades implementadas](#2-funcionalidades-implementadas)
3. [Tecnologias utilizadas](#3-tecnologias-utilizadas)
4. [Arquitetura da aplicação](#4-arquitetura-da-aplicação)
5. [Estrutura do banco de dados](#5-estrutura-do-banco-de-dados)
6. [Como instalar o projeto](#6-como-instalar-o-projeto)
7. [Como executar o sistema](#7-como-executar-o-sistema)
8. [Telas do sistema](#8-telas-do-sistema)
9. [Integrantes](#9-integrantes)

---

## 1. Objetivo do projeto

O **Power Fit** é uma aplicação web para **gestão de alunos e prescrição de treinos**, voltada a Personal Trainers. O Personal cadastra seus alunos, registra anamneses e avaliações físicas, monta treinos com exercícios, séries, repetições, carga e intervalo, e atribui esses treinos aos alunos. O aluno acessa o sistema com a própria conta para visualizar, de forma organizada, os treinos prescritos para ele, e pode enviar atualizações de evolução e dúvidas ao Personal.

O projeto foi desenvolvido como trabalho prático da disciplina de Desenvolvimento de Sistema Web, no curso de Tecnologia em Análise e Desenvolvimento de Sistemas, sob orientação do Prof. Me. Andre Gomes de Lira Muniz. A plataforma **MFIT Personal** foi usada apenas como referência de negócio para compreender o problema e as funcionalidades. A identidade visual, o código-fonte e a marca do Power Fit são próprios e **não reproduzem** os da plataforma de referência.

## 2. Funcionalidades implementadas

O sistema tem dois perfis de acesso: **Personal** e **Aluno**.

### Autenticação e controle de acesso

- Cadastro de usuário: o Personal é cadastrado pela rota `POST /api/auth/register`, e os **alunos são cadastrados pelo próprio Personal**, a partir da matrícula do aluno (veja o módulo Alunos).
- Login com geração de token JWT e logout.
- Controle de acesso por perfil: cada rota da API só aceita o perfil autorizado (`PERSONAL` ou `ALUNO`).
- Troca de senha pelo próprio usuário. Alunos cadastrados pelo Personal entram com a senha inicial `123` e recebem um aviso para trocá-la.

### Perfil Personal

| Módulo | O que é possível fazer |
|---|---|
| **Alunos** | Cadastrar, editar, consultar, excluir e listar alunos. O cadastro do aluno é criado **somente pelo perfil do Personal, a partir da matrícula do aluno**, e gera automaticamente a conta de acesso dele (e-mail e senha inicial `123`). |
| **Anamnese** | Registrar objetivo, histórico de atividade física, restrições e observações; editar e excluir; consultar o histórico de anamneses do aluno. |
| **Avaliação física** | Cadastrar peso, altura, percentual de gordura e medidas (braço, cintura, quadril, coxa); editar, excluir e consultar o **histórico** de avaliações de cada aluno. |
| **Exercícios** | Cadastrar, editar, excluir e consultar exercícios, classificados por **grupo muscular** e **categoria**. |
| **Treinos** | Criar o treino (nome e descrição), adicionar exercícios com **séries, repetições, carga, intervalo e observações**, remover exercícios e excluir o treino. |
| **Atribuição de treinos** | Atribuir um treino a um ou mais alunos e remover a atribuição. Um aluno pode ter diferentes treinos, e o mesmo treino pode ser usado por vários alunos. |
| **Comentários** | Receber os comentários dos alunos, filtrar por tipo (evolução ou dúvida) ou por não lidos, e marcar como lido. O menu mostra a quantidade de não lidos. |

### Perfil Aluno

- **Início** com saudação personalizada e acesso rápido às seções.
- **Exercícios:** escolha, em uma barra de seleção, de um dos treinos prescritos pelo Personal.
- **Treinos:** visualização organizada do treino escolhido, com um quadro por exercício mostrando séries × repetições, carga e tempo de descanso.
- **Comentários:** envio de atualizações de evolução (perda de peso, ganho de massa muscular etc.) ou de dúvidas sobre os exercícios ao Personal, com histórico e indicação de "visto pelo Personal".

### Interface

- Identidade visual própria, em tema escuro.
- Layout responsivo, com menu em formato de três traços (hambúrguer) em telas pequenas.
- Página inicial com apresentação das funcionalidades do portal e rodapé institucional.

### Regras de negócio principais

- Não existe cadastro público de alunos: toda conta de aluno nasce do cadastro feito por um Personal, a partir da matrícula do aluno.
- Um Personal só enxerga e altera os **seus próprios** alunos, treinos, anamneses, avaliações e comentários.
- O treino é um **modelo reutilizável** que pertence ao Personal. A ligação com cada aluno é feita por uma tabela de atribuição, o que permite vários treinos por aluno e vários alunos por treino.
- Ao excluir um treino, as atribuições dele também são removidas. Ao excluir um aluno, a conta de acesso dele é removida junto.
- O aluno só acessa os treinos que foram atribuídos a ele e só pode enviar comentários em seu próprio nome.
- As senhas são armazenadas com hash (bcrypt) e nunca em texto puro.

### Melhorias futuras

Funcionalidades planejadas, mas **ainda não implementadas**:

- Histórico consolidado do aluno em uma única tela e área "Minha evolução" para o aluno.
- Gráficos de evolução de peso e medidas corporais.
- Dashboard com indicadores no Personal.
- Busca e filtros nas listas de alunos e exercícios.
- Upload de imagens, vídeos demonstrativos dos exercícios, calendário de treinos, controle de frequência e controle financeiro.

## 3. Tecnologias utilizadas

| Camada | Tecnologia |
|---|---|
| **Front-end** | React, Vite, JavaScript, CSS |
| **Back-end** | Node.js, Express |
| **Banco de dados** | PostgreSQL |
| **ORM e migrações** | Prisma |
| **Autenticação** | JSON Web Token (`jsonwebtoken`) e `bcryptjs` |
| **Outras bibliotecas** | `cors`, `dotenv` |
| **Testes da API** | Postman |
| **Controle de versão** | Git e GitHub |

**Versões usadas no desenvolvimento:** Node.js 24.20.0, PostgreSQL 17.11 e Prisma 7.10.

## 4. Arquitetura da aplicação

A aplicação segue uma arquitetura em **três camadas**, com o front-end separado do back-end e comunicação por uma **API REST** que troca dados em JSON.

```mermaid
flowchart LR
    A["Front-end<br/>React + Vite<br/>localhost:5173"] -- "HTTP / JSON<br/>Authorization: Bearer token" --> B["API REST<br/>Node.js + Express<br/>localhost:3000"]
    B -- "Prisma ORM" --> C[("PostgreSQL<br/>sistema_treinos")]
```

### Fluxo de uma requisição protegida

1. O front-end envia a requisição com o token JWT no cabeçalho `Authorization`.
2. O `authMiddleware` valida o token e identifica o usuário.
3. O `autorizarTipo` confere se o perfil (`PERSONAL` ou `ALUNO`) tem permissão para a rota.
4. O controller aplica as regras de negócio e valida os dados.
5. O Prisma executa a consulta no PostgreSQL e o controller devolve a resposta em JSON.

### Estrutura de pastas

```
Power-Fit/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # modelo do banco de dados
│   │   ├── migrations/          # scripts de criação do banco
│   │   └── seed.js              # carga inicial (contas de teste e dados de exemplo)
│   ├── src/
│   │   ├── config/              # conexão com o banco (Prisma)
│   │   ├── controllers/         # regras de negócio
│   │   ├── middleware/          # autenticação e autorização
│   │   ├── routes/              # definição das rotas da API
│   │   └── server.js            # inicialização do servidor
│   ├── .env.example             # modelo das variáveis de ambiente
│   └── package.json
├── frontend/
│   ├── public/                  # favicon
│   ├── src/
│   │   ├── assets/              # logotipo
│   │   ├── components/          # componentes reutilizáveis
│   │   ├── services/            # chamadas à API
│   │   ├── App.jsx              # telas e navegação
│   │   ├── App.css              # estilos
│   │   └── main.jsx
│   └── package.json
├── docs/img/                    # prints do sistema
└── README.md
```

### Principais endpoints da API

Todas as rotas abaixo, exceto login e cadastro, exigem token JWT.

| Recurso | Rotas | Perfil |
|---|---|---|
| Autenticação | `POST /api/auth/register`, `POST /api/auth/login`, `PUT /api/auth/senha`, `GET /api/auth/me` | Público / autenticado |
| Alunos | `GET`, `POST /api/alunos` · `GET`, `PUT`, `DELETE /api/alunos/:id` | Personal |
| Anamnese | `GET`, `POST /api/alunos/:id/anamnese` · `PUT`, `DELETE /api/alunos/:id/anamnese/:anamneseId` | Personal |
| Avaliação física | `GET`, `POST /api/alunos/:id/avaliacoes` · `PUT`, `DELETE /api/alunos/:id/avaliacoes/:avaliacaoId` | Personal |
| Exercícios | `/api/exercicios` (cadastrar, listar, consultar, editar e excluir) | Personal |
| Treinos | `GET`, `POST /api/treinos` · `GET`, `PUT`, `DELETE /api/treinos/:id` | Personal |
| Exercícios do treino | `GET`, `POST /api/treinos/:id/exercicios` · `PUT`, `DELETE /api/treinos/:id/exercicios/:treinoExercicioId` | Personal |
| Atribuição de treinos | `GET`, `POST /api/treinos/:id/alunos` · `DELETE /api/treinos/:id/alunos/:alunoId` | Personal |
| Treinos do aluno | `GET /api/meus-treinos` | Aluno |
| Comentários | `POST /api/comentarios`, `GET /api/comentarios/meus` | Aluno |
| Comentários | `GET /api/comentarios`, `PATCH /api/comentarios/:id/lido` | Personal |
| Saúde da API | `GET /api/health` | Público |

## 5. Estrutura do banco de dados

O banco é relacional (PostgreSQL), modelado e versionado com o Prisma. A cadeia principal de relacionamentos é **Usuário → Aluno → Avaliação** e **Usuário → Treino → Exercício**, ligada ao aluno pela tabela de atribuição `AlunoTreino`.

```mermaid
erDiagram
    USUARIO ||--o{ ALUNO : "acompanha (personal)"
    USUARIO |o--o| ALUNO : "conta de acesso"
    USUARIO ||--o{ TREINO : cria
    ALUNO ||--o{ ANAMNESE : possui
    ALUNO ||--o{ AVALIACAO : possui
    ALUNO ||--o{ COMENTARIO : envia
    ALUNO ||--o{ ALUNO_TREINO : recebe
    TREINO ||--o{ ALUNO_TREINO : "atribuído em"
    TREINO ||--o{ TREINO_EXERCICIO : contém
    EXERCICIO ||--o{ TREINO_EXERCICIO : "usado em"

    USUARIO {
        int id PK
        string nome
        string email UK
        string senha
        enum tipo "PERSONAL ou ALUNO"
        boolean deveTrocarSenha
    }
    ALUNO {
        int id PK
        int usuarioId FK
        int personalId FK
        string nome
        date dataNascimento
        string telefone
        string objetivo
        string observacoes
    }
    ANAMNESE {
        int id PK
        int alunoId FK
        string objetivo
        string historicoAtividadeFisica
        string restricoes
        string observacoes
    }
    AVALIACAO {
        int id PK
        int alunoId FK
        float peso
        float altura
        float percentualGordura
        float braco
        float cintura
        float quadril
        float coxa
        string observacoes
        date data
    }
    EXERCICIO {
        int id PK
        string nome
        string descricao
        string grupoMuscular
        string categoria
    }
    TREINO {
        int id PK
        int personalId FK
        string nome
        string descricao
    }
    ALUNO_TREINO {
        int id PK
        int alunoId FK
        int treinoId FK
        date atribuidoEm
    }
    TREINO_EXERCICIO {
        int id PK
        int treinoId FK
        int exercicioId FK
        int series
        int repeticoes
        float carga
        int intervalo
        string observacoes
        int ordem
    }
    COMENTARIO {
        int id PK
        int alunoId FK
        enum tipo "EVOLUCAO ou DUVIDA"
        string mensagem
        boolean lido
        date createdAt
    }
```

### Descrição das tabelas

| Tabela | Descrição |
|---|---|
| `Usuario` | Contas de acesso, tanto de Personal quanto de aluno. O campo `tipo` define o perfil. |
| `Aluno` | Dados do aluno. Pertence a um Personal (`personalId`) e pode ter uma conta de acesso (`usuarioId`). |
| `Anamnese` | Anamneses do aluno. Pode haver várias, o que mantém o histórico. |
| `Avaliacao` | Avaliações físicas do aluno. Cada registro é uma avaliação, o que forma o histórico. |
| `Exercicio` | Catálogo de exercícios, classificados por grupo muscular e categoria. |
| `Treino` | Treino criado por um Personal (modelo reutilizável). |
| `TreinoExercicio` | Exercícios de um treino, com séries, repetições, carga, intervalo, observações e ordem. |
| `AlunoTreino` | Atribuição de treinos a alunos (relação muitos-para-muitos). Tem restrição de unicidade por par aluno e treino. |
| `Comentario` | Mensagens do aluno ao Personal, do tipo evolução ou dúvida, com indicação de lido. |

### Scripts de criação do banco

Os scripts de criação ficam em [`backend/prisma/migrations`](backend/prisma/migrations), e o modelo completo está em [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma). O comando `npx prisma migrate deploy` cria todas as tabelas em um banco vazio, e o script [`backend/prisma/seed.js`](backend/prisma/seed.js) popula o banco com as contas de teste e dados de exemplo.

## 6. Como instalar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) (desenvolvido com a versão 24.20.0) e npm
- [PostgreSQL](https://www.postgresql.org/) (desenvolvido com a versão 17.11)
- [Git](https://git-scm.com/)

### Passo a passo

**1. Clonar o repositório**

```bash
git clone https://github.com/ViniciusLoyola01/Power-Fit.git
cd Power-Fit
```

**2. Criar o banco de dados**

Pelo `psql` ou pelo pgAdmin, crie um banco vazio chamado `sistema_treinos`:

```sql
CREATE DATABASE sistema_treinos;
```

**3. Configurar e instalar o back-end**

```bash
cd backend
npm install
```

Crie o arquivo `.env` a partir do modelo e ajuste os valores:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# Linux / macOS
cp .env.example .env
```

Conteúdo do `.env`:

```env
DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/sistema_treinos?schema=public"
JWT_SECRET="troque-por-uma-frase-longa-e-aleatoria"
PORT=3000
```

Substitua `SUA_SENHA` pela senha do seu usuário do PostgreSQL. Em seguida, crie as tabelas e gere o cliente do Prisma:

```bash
npx prisma migrate deploy
npx prisma generate
```

Por fim, execute a carga inicial, que cria as contas de teste (Personal e Aluno) e alguns dados de exemplo:

```bash
node prisma/seed.js
```

**4. Instalar o front-end**

```bash
cd ../frontend
npm install
```

## 7. Como executar o sistema

Use **dois terminais**, um para o back-end e outro para o front-end.

**Terminal 1: back-end**

```bash
cd backend
node src/server.js
```

A API sobe em `http://localhost:3000`. Para conferir se ela e o banco estão funcionando, abra `http://localhost:3000/api/health`, que deve responder com o status `ok`.

**Terminal 2: front-end**

```bash
cd frontend
npm run dev
```

Abra no navegador o endereço exibido pelo Vite, normalmente `http://localhost:5173`.

### Contas de teste

A carga inicial (`node prisma/seed.js`, feita na instalação) cria duas contas padrão para testar o sistema:

| Perfil | Login | Senha |
|---|---|---|
| **Personal** | `Personal@teste.com` | `123456` |
| **Aluno** | `Aluno@teste.com` | `123456` |

O e-mail do login não diferencia maiúsculas de minúsculas. A carga inicial também cria exercícios de exemplo, uma anamnese, duas avaliações físicas (que formam o histórico) e o treino **"Treino A - Peito e Tríceps"**, já atribuído ao aluno de teste, para que o sistema abra com dados. Novos usuários Personal podem ser cadastrados pela rota `POST /api/auth/register`.

### Fluxo sugerido de demonstração

1. Entre como **Personal** em `http://localhost:5173`.
2. Em **Alunos**, cadastre um novo aluno a partir da matrícula dele, informando nome e e-mail. O sistema cria a conta de acesso do aluno com a senha inicial `123`, e o aluno recebe um aviso para trocá-la no primeiro acesso.
3. Registre a **Anamnese** e uma **Avaliação Física** do aluno.
4. Cadastre alguns **Exercícios**.
5. Em **Treinos**, crie um treino e adicione os exercícios com séries, repetições, carga e intervalo.
6. Use **Atribuir a aluno** para vincular o treino ao aluno.
7. Saia da conta e entre como aluno: com o aluno recém-cadastrado (e-mail e senha `123`) ou com a conta de teste `Aluno@teste.com`.
8. Na área do aluno, escolha o treino em **Exercícios** e visualize-o em **Treinos**. Envie um comentário em **Comentários** e confira a mensagem no acesso do Personal.

---

## 8. Telas do sistema

> Os prints ficam na pasta [`docs/img`](docs/img).

### Login

![Tela de login](docs/img/01-login.png)

### Início do Personal

![Início do Personal](docs/img/02-inicio-personal.png)

### Alunos

![Gestão de alunos](docs/img/03-alunos.png)

### Anamnese

![Anamnese](docs/img/04-anamnese.png)

### Avaliação física

![Avaliação física](docs/img/05-avaliacao-fisica.png)

### Exercícios

![Cadastro de exercícios](docs/img/06-exercicios.png)

### Treinos e atribuição ao aluno

![Treinos](docs/img/07-treinos.png)

![Atribuição de treino ao aluno](docs/img/08-atribuicao.png)

### Comentários dos alunos (Personal)

![Comentários no acesso do Personal](docs/img/09-comentarios-personal.png)

### Área do aluno

![Início do aluno](docs/img/10-inicio-aluno.png)

![Escolha do treino](docs/img/11-escolha-treino.png)

![Treino do aluno](docs/img/12-treino-aluno.png)

![Comentários do aluno](docs/img/13-comentarios-aluno.png)

### Versão para celular

![Menu no celular](docs/img/14-mobile-menu.png)

## 9. Integrantes

| Nome | Responsabilidade | GitHub |
|---|---|---|
| **Vinicius Alexandre de Loyola Silva** | Desenvolvimento completo: front-end, back-end, modelagem do banco de dados, identidade visual e documentação | [@ViniciusLoyola01](https://github.com/ViniciusLoyola01) |

---

<div align="center">

Projeto acadêmico desenvolvido para fins de estudo. © 2026 Power Fit

</div>