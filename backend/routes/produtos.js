const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// Consulta base: junta o produto com o nome da categoria
const SELECT_PRODUTOS = `
    SELECT p.id, p.nome, p.descricao, p.preco::float AS preco, p.origem,
           p.categoria_id, c.nome AS categoria
    FROM produtos p
    JOIN categorias c ON c.id = p.categoria_id
`;

// Confere os dados de um produto. Devolve uma mensagem de erro ou null.
function validarProduto(corpo) {
    const { nome, preco, origem, categoria_id } = corpo;
    if (!nome || nome.trim().length < 2) return "Informe o nome do produto.";
    if (preco === undefined || preco === "" || isNaN(Number(preco)) || Number(preco) < 0)
        return "Informe um preço válido.";
    if (origem !== "Nacional" && origem !== "Importado")
        return "A origem deve ser Nacional ou Importado.";
    if (!categoria_id) return "Escolha uma categoria.";
    return null;
}

// GET /api/produtos  -> lista todos
router.get("/", async (req, res) => {
    try {
        const resultado = await pool.query(SELECT_PRODUTOS + " ORDER BY p.id");
        res.json(resultado.rows);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao buscar produtos." });
    }
});

// GET /api/produtos/:id  -> busca um
router.get("/:id", async (req, res) => {
    try {
        const resultado = await pool.query(SELECT_PRODUTOS + " WHERE p.id = $1", [req.params.id]);
        if (resultado.rows.length === 0) {
            return res.status(404).json({ erro: "Produto não encontrado." });
        }
        res.json(resultado.rows[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao buscar o produto." });
    }
});

// POST /api/produtos  -> cria
router.post("/", async (req, res) => {
    const erroValidacao = validarProduto(req.body);
    if (erroValidacao) return res.status(400).json({ erro: erroValidacao });

    const { nome, descricao, preco, origem, categoria_id } = req.body;
    try {
        const resultado = await pool.query(
            `INSERT INTO produtos (nome, descricao, preco, origem, categoria_id)
             VALUES ($1, $2, $3, $4, $5) RETURNING id`,
            [nome.trim(), descricao || "", preco, origem, categoria_id]
        );
        const criado = await pool.query(SELECT_PRODUTOS + " WHERE p.id = $1", [resultado.rows[0].id]);
        res.status(201).json(criado.rows[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao cadastrar o produto." });
    }
});

// PUT /api/produtos/:id  -> altera
router.put("/:id", async (req, res) => {
    const erroValidacao = validarProduto(req.body);
    if (erroValidacao) return res.status(400).json({ erro: erroValidacao });

    const { nome, descricao, preco, origem, categoria_id } = req.body;
    try {
        const resultado = await pool.query(
            `UPDATE produtos
             SET nome = $1, descricao = $2, preco = $3, origem = $4, categoria_id = $5
             WHERE id = $6 RETURNING id`,
            [nome.trim(), descricao || "", preco, origem, categoria_id, req.params.id]
        );
        if (resultado.rows.length === 0) {
            return res.status(404).json({ erro: "Produto não encontrado." });
        }
        const atualizado = await pool.query(SELECT_PRODUTOS + " WHERE p.id = $1", [req.params.id]);
        res.json(atualizado.rows[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao alterar o produto." });
    }
});

// DELETE /api/produtos/:id  -> remove
router.delete("/:id", async (req, res) => {
    try {
        const resultado = await pool.query("DELETE FROM produtos WHERE id = $1 RETURNING id", [req.params.id]);
        if (resultado.rows.length === 0) {
            return res.status(404).json({ erro: "Produto não encontrado." });
        }
        res.json({ mensagem: "Produto removido." });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao remover o produto." });
    }
});

module.exports = router;
