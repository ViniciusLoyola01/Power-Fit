
const prisma = require("../config/prisma");

// Validar os campos numéricos da avaliação física
const validarCamposNumericos = (campos) => {
    for (const [campo, valor] of Object.entries(campos)) {
        if (
            valor !== undefined &&
            valor !== null &&
            (typeof valor !== "number" || !Number.isFinite(valor))
        ) {
            return `O campo ${campo} deve ser um número válido.`;
        }

        if (valor !== undefined && valor !== null && valor < 0) {
            return `O campo ${campo} não pode ser negativo.`;
        }
    }

    if (
        campos.percentualGordura != null &&
        campos.percentualGordura > 100
    ) {
        return "O percentual de gordura deve estar entre 0 e 100.";
    }

    return null;
};

// Cadastrar avaliação física de um aluno
const cadastrarAvaliacao = async (req, res) => {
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
            peso,
            altura,
            percentualGordura,
            braco,
            cintura,
            quadril,
            coxa,
            observacoes,
            data
        } = req.body;

        const camposNumericos = {
            peso,
            altura,
            percentualGordura,
            braco,
            cintura,
            quadril,
            coxa
        };

        const erroValidacao = validarCamposNumericos(camposNumericos);

        if (erroValidacao) {
            return res.status(400).json({
                message: erroValidacao
            });
        }

        let dataAvaliacao;

        if (data !== undefined) {
            dataAvaliacao = new Date(data);

            if (Number.isNaN(dataAvaliacao.getTime())) {
                return res.status(400).json({
                    message: "Data da avaliação inválida."
                });
            }
        }

        const avaliacao = await prisma.avaliacao.create({
            data: {
                alunoId,
                peso: peso ?? null,
                altura: altura ?? null,
                percentualGordura: percentualGordura ?? null,
                braco: braco ?? null,
                cintura: cintura ?? null,
                quadril: quadril ?? null,
                coxa: coxa ?? null,
                observacoes: observacoes ?? null,
                ...(dataAvaliacao && { data: dataAvaliacao })
            }
        });

        return res.status(201).json({
            message: "Avaliação física cadastrada com sucesso.",
            avaliacao
        });
    } catch (error) {
        console.error("Erro ao cadastrar avaliação física:", error);

        return res.status(500).json({
            message: "Erro ao cadastrar avaliação física."
        });
    }
};

// Listar avaliações físicas de um aluno
const listarAvaliacoes = async (req, res) => {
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

        const avaliacoes = await prisma.avaliacao.findMany({
            where: {
                alunoId
            },
            orderBy: {
                data: "desc"
            }
        });

        return res.status(200).json({
            total: avaliacoes.length,
            avaliacoes
        });
    } catch (error) {
        console.error("Erro ao listar avaliações físicas:", error);

        return res.status(500).json({
            message: "Erro ao listar avaliações físicas."
        });
    }
};

// Atualizar uma avaliação física
const atualizarAvaliacao = async (req, res) => {
    try {
        const alunoId = Number(req.params.id);
        const avaliacaoId = Number(req.params.avaliacaoId);

        if (!Number.isInteger(alunoId) || alunoId <= 0) {
            return res.status(400).json({
                message: "ID do aluno inválido."
            });
        }

        if (!Number.isInteger(avaliacaoId) || avaliacaoId <= 0) {
            return res.status(400).json({
                message: "ID da avaliação inválido."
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

        const avaliacaoExistente = await prisma.avaliacao.findFirst({
            where: {
                id: avaliacaoId,
                alunoId
            }
        });

        if (!avaliacaoExistente) {
            return res.status(404).json({
                message: "Avaliação física não encontrada."
            });
        }

        const {
            peso,
            altura,
            percentualGordura,
            braco,
            cintura,
            quadril,
            coxa,
            observacoes,
            data
        } = req.body;

        const camposNumericos = {
            peso,
            altura,
            percentualGordura,
            braco,
            cintura,
            quadril,
            coxa
        };

        const erroValidacao = validarCamposNumericos(camposNumericos);

        if (erroValidacao) {
            return res.status(400).json({
                message: erroValidacao
            });
        }

        let dataAvaliacao;

        if (data !== undefined) {
            dataAvaliacao = new Date(data);

            if (Number.isNaN(dataAvaliacao.getTime())) {
                return res.status(400).json({
                    message: "Data da avaliação inválida."
                });
            }
        }

        const dadosAtualizacao = {};

        for (const [campo, valor] of Object.entries(camposNumericos)) {
            if (valor !== undefined) {
                dadosAtualizacao[campo] = valor;
            }
        }

        if (observacoes !== undefined) {
            if (observacoes !== null && typeof observacoes !== "string") {
                return res.status(400).json({
                    message: "O campo observacoes deve ser um texto."
                });
            }

            dadosAtualizacao.observacoes = observacoes;
        }

        if (dataAvaliacao !== undefined) {
            dadosAtualizacao.data = dataAvaliacao;
        }

        if (Object.keys(dadosAtualizacao).length === 0) {
            return res.status(400).json({
                message: "Informe pelo menos um campo para atualizar."
            });
        }

        const avaliacao = await prisma.avaliacao.update({
            where: {
                id: avaliacaoId
            },
            data: dadosAtualizacao
        });

        return res.status(200).json({
            message: "Avaliação física atualizada com sucesso.",
            avaliacao
        });
    } catch (error) {
        console.error("Erro ao atualizar avaliação física:", error);

        return res.status(500).json({
            message: "Erro ao atualizar avaliação física."
        });
    }
};

// Excluir uma avaliação física
const excluirAvaliacao = async (req, res) => {
    try {
        const alunoId = Number(req.params.id);
        const avaliacaoId = Number(req.params.avaliacaoId);

        if (!Number.isInteger(alunoId) || alunoId <= 0) {
            return res.status(400).json({
                message: "ID do aluno inválido."
            });
        }

        if (!Number.isInteger(avaliacaoId) || avaliacaoId <= 0) {
            return res.status(400).json({
                message: "ID da avaliação inválido."
            });
        }

        // Verifica se o aluno pertence ao Personal autenticado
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

        // Confirma que a avaliação pertence ao aluno informado
        const avaliacao = await prisma.avaliacao.findFirst({
            where: {
                id: avaliacaoId,
                alunoId
            }
        });

        if (!avaliacao) {
            return res.status(404).json({
                message: "Avaliação física não encontrada."
            });
        }

        await prisma.avaliacao.delete({
            where: {
                id: avaliacaoId
            }
        });

        return res.status(200).json({
            message: "Avaliação física excluída com sucesso."
        });
    } catch (error) {
        console.error("Erro ao excluir avaliação física:", error);

        return res.status(500).json({
            message: "Erro ao excluir avaliação física."
        });
    }
};

module.exports = {
    cadastrarAvaliacao,
    listarAvaliacoes,
    atualizarAvaliacao,
    excluirAvaliacao
};
