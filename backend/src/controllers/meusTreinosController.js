const prisma = require("../config/prisma");

// Treinos do aluno
const meusTreinos = async (req, res) => {
    try {
        // Localiza o aluno vinculado
        const aluno = await prisma.aluno.findFirst({
            where: {
                usuarioId: req.usuario.id
            },
            select: {
                id: true,
                nome: true,
                objetivo: true
            }
        });

        if (!aluno) {
            return res.status(404).json({
                message: "Cadastro de aluno não encontrado para este usuário."
            });
        }

        // Busca apenas os treinos atribuídos a este aluno
        const treinos = await prisma.treino.findMany({
            where: {
                alunos: {
                    some: {
                        alunoId: aluno.id
                    }
                }
            },
            include: {
                exercicios: {
                    include: {
                        exercicio: true
                    },
                    orderBy: {
                        ordem: "asc"
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            aluno,
            treinos
        });
    } catch (error) {
        console.error("Erro ao listar treinos do aluno:", error);

        return res.status(500).json({
            message: "Erro interno ao consultar seus treinos."
        });
    }
};

module.exports = {
    meusTreinos
};