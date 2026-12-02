const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const autorizarTipo = require("../middleware/autorizarTipo");

const { meusTreinos } = require("../controllers/meusTreinosController");

// Somente o ALUNO autenticado acessa os próprios treinos (leitura)
router.get(
    "/",
    authMiddleware,
    autorizarTipo("ALUNO"),
    meusTreinos
);

module.exports = router;