# Autobots — Peças Automotivas

Site full-stack da **Autobots**, uma loja de peças automotivas nacionais e importadas.
Projeto Final da unidade curricular de Desenvolvimento Web (Tecnologia em Análise e Desenvolvimento de Sistemas, 2ª fase — Faculdade Senac Concórdia).

## Empresa e nicho

- **Empresa:** Autobots
- **Nicho:** comércio de peças automotivas (motor, freios e suspensão), nacionais e importadas

## Integrantes

- [Nome Felipe Jorge Grando]
- [Nome Israel]

## O que o site faz

- **Página inicial:** apresentação da loja, categorias, peças em destaque (carregadas do banco) e chamada para contato.
- **Produtos:** catálogo carregado do banco, com busca por texto e filtro por categoria.
- **Contato:** formulário (nome, e-mail, telefone, assunto e mensagem) que salva a mensagem no banco e mostra se o envio deu certo ou não. Também traz as informações de atendimento presencial.
- **Área administrativa (`/admin.html`):** acesso à tela por senha (`admin123`), cadastro, alteração e remoção de produtos. Tudo o que é feito ali aparece na página de produtos. A senha está no JavaScript do navegador e serve apenas como bloqueio visual; não substitui autenticação segura no servidor.

## Tecnologias

- **Front-end:** HTML, CSS e JavaScript puro (sem frameworks)
- **Back-end:** Node.js com Express
- **Banco de dados:** PostgreSQL (biblioteca `pg`)
- **Configuração:** variáveis de ambiente em arquivo `.env` (biblioteca `dotenv`)

## Estrutura do projeto

```text
Autobots/
├── backend/
│   ├── config/db.js          conexão com o PostgreSQL
│   ├── routes/               rotas da API (produtos, categorias, contatos)
│   ├── server.js             servidor Express (API + arquivos do front-end)
│   ├── .env.example          modelo do arquivo de configuração
│   └── package.json
├── banco/
│   └── Autobots.sql          script que recria o banco do zero, com os dados iniciais
└── frontend/
    ├── index.html, produtos.html, contato.html, admin.html
    ├── css/style.css
    └── js/main.js, admin.js
```

## Como rodar o projeto

**Pré-requisitos:** [Node.js](https://nodejs.org) e [PostgreSQL](https://www.postgresql.org/download/) instalados.

1. **Clonar o repositório**
   ```bash
   git clone https://github.com/Felipe195-Gr/Autobots.git
   cd Autobots
   ```

2. **Criar o banco de dados.** O script apaga e recria o banco `autobots`, cria as tabelas e insere os produtos iniciais:
   ```bash
   psql -U postgres -f banco/Autobots.sql
   ```
   Se usar o pgAdmin: crie um banco chamado `autobots`, abra a Query Tool nele e execute o conteúdo do script, **sem as 3 primeiras linhas de comando** (`DROP DATABASE`, `CREATE DATABASE` e `\connect`).

3. **Configurar o `.env`.** Dentro de `backend/`, copie o modelo e preencha com a senha do seu PostgreSQL:
   ```bash
   cd backend
   copy .env.example .env      # no Linux/macOS: cp .env.example .env
   ```
   Se a senha tiver o caractere `#`, coloque-a entre aspas: `DB_PASSWORD="minha#senha"`.

4. **Instalar as dependências e iniciar**
   ```bash
   npm install
   npm run dev
   ```

5. **Abrir no navegador:** http://localhost:3000

## API

| Método | Rota | O que faz |
|---|---|---|
| GET | `/api/status` | Teste: confirma que a API está no ar |
| GET | `/api/categorias` | Lista as categorias |
| GET | `/api/produtos` | Lista os produtos |
| GET | `/api/produtos/:id` | Busca um produto |
| POST | `/api/produtos` | Cadastra um produto |
| PUT | `/api/produtos/:id` | Altera um produto |
| DELETE | `/api/produtos/:id` | Remove um produto |
| POST | `/api/contatos` | Salva uma mensagem do formulário de contato |

## Banco de dados

Três tabelas: `categorias`, `produtos` (cada produto pertence a uma categoria) e `contatos` (mensagens recebidas pelo formulário). O script `banco/Autobots.sql` cria tudo do zero e já traz 3 categorias e 12 produtos para o catálogo funcionar.
