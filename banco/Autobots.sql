-- =====================================================
-- Autobots - Script do banco de dados (PostgreSQL)
-- Recria o banco do zero e já insere os dados iniciais.
--
-- Como executar (no terminal, na pasta do projeto):
--   psql -U postgres -f banco/autobots.sql
--
-- Se usar o pgAdmin: apague as 3 primeiras linhas de comando
-- abaixo (DROP DATABASE, CREATE DATABASE e \connect), crie o
-- banco "autobots" pelo próprio pgAdmin e execute o restante.
-- =====================================================

DROP DATABASE IF EXISTS autobots;
CREATE DATABASE autobots;
\connect autobots

-- ---------- Tabelas ----------

CREATE TABLE categorias (
    id   SERIAL PRIMARY KEY,
    nome VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE produtos (
    id           SERIAL PRIMARY KEY,
    nome         VARCHAR(100) NOT NULL,
    descricao    TEXT,
    preco        NUMERIC(10, 2) NOT NULL CHECK (preco >= 0),
    origem       VARCHAR(20) NOT NULL CHECK (origem IN ('Nacional', 'Importado')),
    categoria_id INTEGER NOT NULL REFERENCES categorias (id),
    criado_em    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE contatos (
    id        SERIAL PRIMARY KEY,
    nome      VARCHAR(100) NOT NULL,
    email     VARCHAR(150) NOT NULL,
    telefone  VARCHAR(20) NOT NULL,
    mensagem  TEXT NOT NULL,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ---------- Dados iniciais ----------

INSERT INTO categorias (nome) VALUES
    ('Motor'),
    ('Freios'),
    ('Suspensão');

INSERT INTO produtos (nome, descricao, preco, origem, categoria_id) VALUES
    ('Filtro de óleo', 'Filtro de óleo para motores a gasolina e flex.', 29.90, 'Nacional',
        (SELECT id FROM categorias WHERE nome = 'Motor')),
    ('Vela de ignição (jogo com 4)', 'Jogo com quatro velas de ignição de longa duração.', 119.90, 'Importado',
        (SELECT id FROM categorias WHERE nome = 'Motor')),
    ('Correia dentada', 'Correia dentada reforçada para o sincronismo do motor.', 89.50, 'Nacional',
        (SELECT id FROM categorias WHERE nome = 'Motor')),
    ('Bomba d''água', 'Bomba d''água para o sistema de arrefecimento.', 174.00, 'Importado',
        (SELECT id FROM categorias WHERE nome = 'Motor')),
    ('Pastilha de freio dianteira', 'Jogo de pastilhas dianteiras de baixo ruído.', 79.90, 'Nacional',
        (SELECT id FROM categorias WHERE nome = 'Freios')),
    ('Disco de freio ventilado', 'Disco ventilado para maior dissipação de calor.', 219.90, 'Importado',
        (SELECT id FROM categorias WHERE nome = 'Freios')),
    ('Fluido de freio DOT 4', 'Fluido de freio sintético DOT 4, frasco de 500 ml.', 24.90, 'Nacional',
        (SELECT id FROM categorias WHERE nome = 'Freios')),
    ('Cabo de freio de mão', 'Cabo de aço para o freio de estacionamento.', 46.00, 'Nacional',
        (SELECT id FROM categorias WHERE nome = 'Freios')),
    ('Amortecedor dianteiro', 'Amortecedor dianteiro a gás para mais estabilidade.', 249.90, 'Nacional',
        (SELECT id FROM categorias WHERE nome = 'Suspensão')),
    ('Mola helicoidal', 'Mola helicoidal de aço para suspensão.', 189.00, 'Importado',
        (SELECT id FROM categorias WHERE nome = 'Suspensão')),
    ('Pivô de suspensão', 'Pivô para a articulação da suspensão dianteira.', 64.90, 'Nacional',
        (SELECT id FROM categorias WHERE nome = 'Suspensão')),
    ('Bieleta da barra estabilizadora', 'Bieleta para a barra estabilizadora.', 54.90, 'Importado',
        (SELECT id FROM categorias WHERE nome = 'Suspensão'));