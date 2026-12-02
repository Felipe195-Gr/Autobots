const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// POST /api/contatos  -> salva a mensagem do formulário de contato
router.post("/", async (req, res) => {
    const { nome, email, telefone, mensagem } = req.body;

    if (!nome || nome.trim().length < 3) return res.status(400).json({ erro: "Informe seu nome." });
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ erro: "Informe um e-mail válido." });
    if (!telefone || telefone.replace(/\D/g, "").length < 10) return res.status(400).json({ erro: "Informe um telefone válido, com DDD." });
    if (!mensagem || mensagem.trim().length < 10) return res.status(400).json({ erro: "Escreva uma mensagem com pelo menos 10 caracteres." });

    try {
        await pool.query(
            "INSERT INTO contatos (nome, email, telefone, mensagem) VALUES ($1, $2, $3, $4)",
            [nome.trim(), email.trim(), telefone.trim(), mensagem.trim()]
        );
        res.status(201).json({ mensagem: "Mensagem recebida com sucesso!" });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao salvar a mensagem." });
    }
});

module.exports = router;
