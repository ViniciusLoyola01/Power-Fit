const prisma = require("../config/prisma");

// Cadastrar exercício
const cadastrarExercicio = async (req, res) => {
    try {
        const { nome, descricao, grupoMuscular, categoria } = req.body;

        if (!nome || !nome.trim()) {
            return res.status(400).json({
                message: "O nome do exercício é obrigatório."
            });
        }

        const exercicio = await prisma.exercicio.create({
            data: {
                nome: nome.trim(),
                descricao,
                grupoMuscular,
                categoria
            }
        });

        return res.status(201).json({
            message: "Exercício cadastrado com sucesso.",
            exercicio
        });
    } catch (error) {
        console.error("Erro ao cadastrar exercício:", error);

        return res.status(500).json({
            message: "Erro interno ao cadastrar exercício."
        });
    }
};

// Listar exercícios
const listarExercicios = async (req, res) => {
    try {
        const exercicios = await prisma.exercicio.findMany({
            orderBy: {
                nome: "asc"
            }
        });

        return res.status(200).json({
            exercicios
        });
    } catch (error) {
        console.error("Erro ao listar exercícios:", error);

        return res.status(500).json({
            message: "Erro interno ao listar exercícios."
        });
    }
};

// Buscar exercício por ID
const buscarExercicioPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID do exercício inválido."
            });
        }

        const exercicio = await prisma.exercicio.findUnique({
            where: { id }
        });

        if (!exercicio) {
            return res.status(404).json({
                message: "Exercício não encontrado."
            });
        }

        return res.status(200).json({
            exercicio
        });
    } catch (error) {
        console.error("Erro ao buscar exercício:", error);

        return res.status(500).json({
            message: "Erro interno ao buscar exercício."
        });
    }
};

// Atualizar exercício
const atualizarExercicio = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome, descricao, grupoMuscular, categoria } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID do exercício inválido."
            });
        }

        const exercicioExistente = await prisma.exercicio.findUnique({
            where: { id }
        });

        if (!exercicioExistente) {
            return res.status(404).json({
                message: "Exercício não encontrado."
            });
        }

        if (nome !== undefined && (typeof nome !== "string" || !nome.trim())) {
            return res.status(400).json({
                message: "O nome do exercício não pode ser vazio."
            });
        }

        const dadosAtualizados = {};

        if (nome !== undefined) dadosAtualizados.nome = nome.trim();
        if (descricao !== undefined) dadosAtualizados.descricao = descricao;
        if (grupoMuscular !== undefined) dadosAtualizados.grupoMuscular = grupoMuscular;
        if (categoria !== undefined) dadosAtualizados.categoria = categoria;

        if (Object.keys(dadosAtualizados).length === 0) {
            return res.status(400).json({
                message: "Informe pelo menos um campo para atualizar."
            });
        }

        const exercicio = await prisma.exercicio.update({
            where: { id },
            data: dadosAtualizados
        });

        return res.status(200).json({
            message: "Exercício atualizado com sucesso.",
            exercicio
        });
    } catch (error) {
        console.error("Erro ao atualizar exercício:", error);

        return res.status(500).json({
            message: "Erro interno ao atualizar exercício."
        });
    }
};

// Excluir exercício
const excluirExercicio = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID do exercício inválido."
            });
        }

        const exercicio = await prisma.exercicio.findUnique({
            where: { id }
        });

        if (!exercicio) {
            return res.status(404).json({
                message: "Exercício não encontrado."
            });
        }

        await prisma.exercicio.delete({
            where: { id }
        });

        return res.status(200).json({
            message: "Exercício excluído com sucesso."
        });
    } catch (error) {
        console.error("Erro ao excluir exercício:", error);

        if (error.code === "P2003" || error.code === "P2014") {
            return res.status(409).json({
                message: "Não é possível excluir este exercício porque ele está vinculado a um ou mais treinos."
            });
        }

        return res.status(500).json({
            message: "Erro interno ao excluir exercício."
        });
    }
};

module.exports = {
    cadastrarExercicio,
    listarExercicios,
    buscarExercicioPorId,
    atualizarExercicio,
    excluirExercicio
};