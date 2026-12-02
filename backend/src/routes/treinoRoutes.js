const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const autorizarTipo = require("../middleware/autorizarTipo");

const {
    cadastrarTreino,
    listarTreinos,
    buscarTreinoPorId,
    atualizarTreino,
    excluirTreino,
    adicionarExercicioAoTreino,
    listarExerciciosDoTreino,
    atualizarExercicioDoTreino,
    removerExercicioDoTreino,
    atribuirTreinoAoAluno,
    listarAlunosDoTreino,
    removerTreinoDoAluno
} = require("../controllers/treinoController");

// Todas as rotas exigem autenticação e perfil PERSONAL
router.use(authMiddleware);
router.use(autorizarTipo("PERSONAL"));

// CRUD de treinos
router.post("/", cadastrarTreino);
router.get("/", listarTreinos);
router.get("/:id", buscarTreinoPorId);
router.put("/:id", atualizarTreino);
router.delete("/:id", excluirTreino);

// Gerenciamento dos exercícios de cada treino
router.post("/:id/exercicios", adicionarExercicioAoTreino);
router.get("/:id/exercicios", listarExerciciosDoTreino);
router.put("/:id/exercicios/:treinoExercicioId", atualizarExercicioDoTreino);
router.delete("/:id/exercicios/:treinoExercicioId", removerExercicioDoTreino);

// Atribuição do treino aos alunos
router.post("/:id/alunos", atribuirTreinoAoAluno);
router.get("/:id/alunos", listarAlunosDoTreino);
router.delete("/:id/alunos/:alunoId", removerTreinoDoAluno);

module.exports = router;