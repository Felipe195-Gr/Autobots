const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// GET /api/categorias
router.get("/", async (req, res) => {
    try {
        const resultado = await pool.query("SELECT id, nome FROM categorias ORDER BY nome");
        res.json(resultado.rows);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao buscar categorias." });
    }
});

module.exports = router;
