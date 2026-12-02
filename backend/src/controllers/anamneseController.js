
const prisma = require("../config/prisma");

// Cadastrar anamnese de um aluno
const cadastrarAnamnese = async (req, res) => {
    try {
        const alunoId = Number(req.params.id);

        if (!Number.isInteger(alunoId) || alunoId <= 0) {
            return res.status(400).json({
                message: "ID do aluno inválido."
            });
        }

        const aluno = await prisma.aluno.findFirst({
            where: {
                id: alunoId,
                personalId: req.usuario.id
            }
        });

        if (!aluno) {
            return res.status(404).json({
                message: "Aluno não encontrado."
            });
        }

        const {
            objetivo,
            historicoAtividadeFisica,
            restricoes,
            observacoes
        } = req.body;

        const anamnese = await prisma.anamnese.create({
            data: {
                alunoId,
                objetivo: objetivo ?? null,
                historicoAtividadeFisica: historicoAtividadeFisica ?? null,
                restricoes: restricoes ?? null,
                observacoes: observacoes ?? null
            }
        });

        return res.status(201).json({
            message: "Anamnese cadastrada com sucesso.",
            anamnese
        });
    } catch (error) {
        console.error("Erro ao cadastrar anamnese:", error);

        return res.status(500).json({
            message: "Erro ao cadastrar anamnese."
        });
    }
};

// Listar anamneses de um aluno
const listarAnamneses = async (req, res) => {
    try {
        const alunoId = Number(req.params.id);

        if (!Number.isInteger(alunoId) || alunoId <= 0) {
            return res.status(400).json({
                message: "ID do aluno inválido."
            });
        }

        const aluno = await prisma.aluno.findFirst({
            where: {
                id: alunoId,
                personalId: req.usuario.id
            }
        });

        if (!aluno) {
            return res.status(404).json({
                message: "Aluno não encontrado."
            });
        }

        const anamneses = await prisma.anamnese.findMany({
            where: {
                alunoId
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            message: "Anamneses consultadas com sucesso.",
            total: anamneses.length,
            anamneses
        });
    } catch (error) {
        console.error("Erro ao listar anamneses:", error);

        return res.status(500).json({
            message: "Erro ao consultar anamneses."
        });
    }
};

// Atualizar uma anamnese
const atualizarAnamnese = async (req, res) => {
    try {
        const alunoId = Number(req.params.id);
        const anamneseId = Number(req.params.anamneseId);

        if (!Number.isInteger(alunoId) || alunoId <= 0) {
            return res.status(400).json({
                message: "ID do aluno inválido."
            });
        }

        if (!Number.isInteger(anamneseId) || anamneseId <= 0) {
            return res.status(400).json({
                message: "ID da anamnese inválido."
            });
        }

        const aluno = await prisma.aluno.findFirst({
            where: {
                id: alunoId,
                personalId: req.usuario.id
            }
        });

        if (!aluno) {
            return res.status(404).json({
                message: "Aluno não encontrado."
            });
        }

        const anamneseExistente = await prisma.anamnese.findFirst({
            where: {
                id: anamneseId,
                alunoId
            }
        });

        if (!anamneseExistente) {
            return res.status(404).json({
                message: "Anamnese não encontrada para este aluno."
            });
        }

        const camposPermitidos = [
            "objetivo",
            "historicoAtividadeFisica",
            "restricoes",
            "observacoes"
        ];

        const dadosAtualizacao = {};

        for (const campo of camposPermitidos) {
            if (req.body[campo] !== undefined) {
                dadosAtualizacao[campo] = req.body[campo];
            }
        }

        if (Object.keys(dadosAtualizacao).length === 0) {
            return res.status(400).json({
                message: "Informe ao menos um campo para atualizar."
            });
        }

        const anamnese = await prisma.anamnese.update({
            where: {
                id: anamneseId
            },
            data: dadosAtualizacao
        });

        return res.status(200).json({
            message: "Anamnese atualizada com sucesso.",
            anamnese
        });
    } catch (error) {
        console.error("Erro ao atualizar anamnese:", error);

        return res.status(500).json({
            message: "Erro ao atualizar anamnese."
        });
    }
};

// Excluir uma anamnese
const excluirAnamnese = async (req, res) => {
    try {
        const alunoId = Number(req.params.id);
        const anamneseId = Number(req.params.anamneseId);

        if (!Number.isInteger(alunoId) || alunoId <= 0) {
            return res.status(400).json({
                message: "ID do aluno inválido."
            });
        }

        if (!Number.isInteger(anamneseId) || anamneseId <= 0) {
            return res.status(400).json({
                message: "ID da anamnese inválido."
            });
        }

        const aluno = await prisma.aluno.findFirst({
            where: {
                id: alunoId,
                personalId: req.usuario.id
            }
        });

        if (!aluno) {
            return res.status(404).json({
                message: "Aluno não encontrado."
            });
        }

        const anamnese = await prisma.anamnese.findFirst({
            where: {
                id: anamneseId,
                alunoId
            }
        });

        if (!anamnese) {
            return res.status(404).json({
                message: "Anamnese não encontrada para este aluno."
            });
        }

        await prisma.anamnese.delete({
            where: {
                id: anamneseId
            }
        });

        return res.status(200).json({
            message: "Anamnese excluída com sucesso."
        });
    } catch (error) {
        console.error("Erro ao excluir anamnese:", error);

        return res.status(500).json({
            message: "Erro ao excluir anamnese."
        });
    }
};

module.exports = {
    cadastrarAnamnese,
    listarAnamneses,
    atualizarAnamnese,
    excluirAnamnese
};
