const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const autorizarTipo = require("../middleware/autorizarTipo");

const {
    cadastrarExercicio,
    listarExercicios,
    buscarExercicioPorId,
    atualizarExercicio,
    excluirExercicio
} = require("../controllers/exercicioController");

// Todas as rotas exigem autenticação e perfil PERSONAL
router.use(authMiddleware);
router.use(autorizarTipo("PERSONAL"));

// Cadastro de exercícios
router.post("/", cadastrarExercicio);

// Listagem de exercícios
router.get("/", listarExercicios);

// Buscar exercício por ID
router.get("/:id", buscarExercicioPorId);

// Atualizar exercício
router.put("/:id", atualizarExercicio);

// Excluir exercício
router.delete("/:id", excluirExercicio);

module.exports = router;