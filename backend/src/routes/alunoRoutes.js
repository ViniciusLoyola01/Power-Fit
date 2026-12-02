
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const autorizarTipo = require("../middleware/autorizarTipo");

const {
    cadastrarAluno,
    listarAlunos,
    buscarAlunoPorId,
    atualizarAluno,
    excluirAluno
} = require("../controllers/alunoController");

const {
    cadastrarAnamnese,
    listarAnamneses,
    atualizarAnamnese,
    excluirAnamnese
} = require("../controllers/anamneseController");

const {
    cadastrarAvaliacao,
    listarAvaliacoes,
    atualizarAvaliacao,
    excluirAvaliacao
} = require("../controllers/avaliacaoController");

// Alunos
router.get(
    "/",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    listarAlunos
);

router.get(
    "/:id",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    buscarAlunoPorId
);

router.post(
    "/",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    cadastrarAluno
);

router.put(
    "/:id",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    atualizarAluno
);

router.delete(
    "/:id",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    excluirAluno
);

// Anamneses
router.post(
    "/:id/anamnese",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    cadastrarAnamnese
);

router.get(
    "/:id/anamnese",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    listarAnamneses
);

router.put(
    "/:id/anamnese/:anamneseId",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    atualizarAnamnese
);

router.delete(
    "/:id/anamnese/:anamneseId",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    excluirAnamnese
);

// Avaliações físicas
router.post(
    "/:id/avaliacoes",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    cadastrarAvaliacao
);

router.get(
    "/:id/avaliacoes",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    listarAvaliacoes
);

router.put(
    "/:id/avaliacoes/:avaliacaoId",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    atualizarAvaliacao
);

router.delete(
    "/:id/avaliacoes/:avaliacaoId",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    excluirAvaliacao
);

module.exports = router;
