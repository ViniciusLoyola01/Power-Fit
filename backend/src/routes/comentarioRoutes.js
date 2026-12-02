const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const autorizarTipo = require("../middleware/autorizarTipo");

const {
    enviarComentario,
    listarMeusComentarios,
    listarComentarios,
    marcarComoLido
} = require("../controllers/comentarioController");

// ALUNO
router.post("/", authMiddleware, autorizarTipo("ALUNO"), enviarComentario);
router.get("/meus", authMiddleware, autorizarTipo("ALUNO"), listarMeusComentarios);

// PERSONAL
router.get("/", authMiddleware, autorizarTipo("PERSONAL"), listarComentarios);
router.patch("/:id/lido", authMiddleware, autorizarTipo("PERSONAL"), marcarComoLido);

module.exports = router;
