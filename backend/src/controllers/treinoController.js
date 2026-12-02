const prisma = require("../config/prisma");

// Cadastrar treino (modelo de treino do Personal, sem aluno)
const cadastrarTreino = async (req, res) => {
    try {
        const { nome, descricao } = req.body;

        if (typeof nome !== "string" || !nome.trim()) {
            return res.status(400).json({
                message: "O nome do treino é obrigatório."
            });
        }

        const treino = await prisma.treino.create({
            data: {
                personalId: req.usuario.id,
                nome: nome.trim(),
                descricao:
                    typeof descricao === "string" && descricao.trim()
                        ? descricao.trim()
                        : null
            }
        });

        return res.status(201).json({
            message: "Treino cadastrado com sucesso.",
            treino
        });
    } catch (error) {
        console.error("Erro ao cadastrar treino:", error);

        return res.status(500).json({
            message: "Erro interno ao cadastrar treino."
        });
    }
};

// Listar treinos do Personal autenticado
const listarTreinos = async (req, res) => {
    try {
        const treinos = await prisma.treino.findMany({
            where: {
                personalId: req.usuario.id
            },
            include: {
                exercicios: {
                    include: {
                        exercicio: true
                    },
                    orderBy: {
                        ordem: "asc"
                    }
                },
                _count: {
                    select: { alunos: true }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({ treinos });
    } catch (error) {
        console.error("Erro ao listar treinos:", error);

        return res.status(500).json({
            message: "Erro interno ao listar treinos."
        });
    }
};

// Buscar treino por ID
const buscarTreinoPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID do treino inválido."
            });
        }

        const treino = await prisma.treino.findFirst({
            where: {
                id,
                personalId: req.usuario.id
            },
            include: {
                alunos: {
                    include: { aluno: true }
                },
                exercicios: {
                    include: {
                        exercicio: true
                    },
                    orderBy: {
                        ordem: "asc"
                    }
                }
            }
        });

        if (!treino) {
            return res.status(404).json({
                message: "Treino não encontrado ou sem permissão de acesso."
            });
        }

        return res.status(200).json({ treino });
    } catch (error) {
        console.error("Erro ao buscar treino:", error);

        return res.status(500).json({
            message: "Erro interno ao buscar treino."
        });
    }
};

// Atualizar dados do treino
const atualizarTreino = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome, descricao } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID do treino inválido."
            });
        }

        if (
            nome !== undefined &&
            (typeof nome !== "string" || !nome.trim())
        ) {
            return res.status(400).json({
                message: "O nome do treino não pode ser vazio."
            });
        }

        const treinoExistente = await prisma.treino.findFirst({
            where: {
                id,
                personalId: req.usuario.id
            }
        });

        if (!treinoExistente) {
            return res.status(404).json({
                message: "Treino não encontrado ou sem permissão de acesso."
            });
        }

        const dadosAtualizados = {};

        if (nome !== undefined) {
            dadosAtualizados.nome = nome.trim();
        }

        if (descricao !== undefined) {
            dadosAtualizados.descricao = descricao;
        }

        if (Object.keys(dadosAtualizados).length === 0) {
            return res.status(400).json({
                message: "Informe pelo menos um campo para atualizar."
            });
        }

        const treino = await prisma.treino.update({
            where: { id },
            data: dadosAtualizados
        });

        return res.status(200).json({
            message: "Treino atualizado com sucesso.",
            treino
        });
    } catch (error) {
        console.error("Erro ao atualizar treino:", error);

        return res.status(500).json({
            message: "Erro interno ao atualizar treino."
        });
    }
};

// Excluir treino
const excluirTreino = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID do treino inválido."
            });
        }

        const treino = await prisma.treino.findFirst({
            where: {
                id,
                personalId: req.usuario.id
            }
        });

        if (!treino) {
            return res.status(404).json({
                message: "Treino não encontrado ou sem permissão de acesso."
            });
        }

        await prisma.treino.delete({
            where: { id }
        });

        return res.status(200).json({
            message: "Treino excluído com sucesso."
        });
    } catch (error) {
        console.error("Erro ao excluir treino:", error);

        return res.status(500).json({
            message: "Erro interno ao excluir treino."
        });
    }
};

// Verificar se o treino pertence ao Personal autenticado
const buscarTreinoDoPersonal = async (treinoId, personalId) => {
    return prisma.treino.findFirst({
        where: {
            id: treinoId,
            personalId
        }
    });
};

// Adicionar exercício a um treino
const adicionarExercicioAoTreino = async (req, res) => {
    try {
        const treinoId = Number(req.params.id);
        const exercicioId = Number(req.body.exercicioId);
        const { series, repeticoes, carga, intervalo, observacoes, ordem } =
            req.body;

        if (!Number.isInteger(treinoId) || treinoId <= 0) {
            return res.status(400).json({
                message: "ID do treino inválido."
            });
        }

        if (!Number.isInteger(exercicioId) || exercicioId <= 0) {
            return res.status(400).json({
                message: "ID do exercício inválido."
            });
        }

        if (!Number.isInteger(series) || series <= 0) {
            return res.status(400).json({
                message: "A quantidade de séries deve ser um inteiro positivo."
            });
        }

        if (!Number.isInteger(repeticoes) || repeticoes <= 0) {
            return res.status(400).json({
                message: "A quantidade de repetições deve ser um inteiro positivo."
            });
        }

        if (
            carga !== undefined &&
            carga !== null &&
            (typeof carga !== "number" ||
                !Number.isFinite(carga) ||
                carga < 0)
        ) {
            return res.status(400).json({
                message: "A carga deve ser um número maior ou igual a zero."
            });
        }

        if (
            intervalo !== undefined &&
            intervalo !== null &&
            (!Number.isInteger(intervalo) || intervalo < 0)
        ) {
            return res.status(400).json({
                message: "O intervalo deve ser um inteiro maior ou igual a zero."
            });
        }

        if (
            ordem !== undefined &&
            ordem !== null &&
            (!Number.isInteger(ordem) || ordem < 0)
        ) {
            return res.status(400).json({
                message: "A ordem deve ser um inteiro maior ou igual a zero."
            });
        }

        const treino = await buscarTreinoDoPersonal(
            treinoId,
            req.usuario.id
        );

        if (!treino) {
            return res.status(404).json({
                message: "Treino não encontrado ou sem permissão de acesso."
            });
        }

        const exercicio = await prisma.exercicio.findUnique({
            where: { id: exercicioId }
        });

        if (!exercicio) {
            return res.status(404).json({
                message: "Exercício não encontrado."
            });
        }

        const treinoExercicio = await prisma.treinoExercicio.create({
            data: {
                treinoId,
                exercicioId,
                series,
                repeticoes,
                carga: carga ?? null,
                intervalo: intervalo ?? null,
                observacoes: observacoes ?? null,
                ordem: ordem ?? null
            },
            include: {
                exercicio: true
            }
        });

        return res.status(201).json({
            message: "Exercício adicionado ao treino com sucesso.",
            treinoExercicio
        });
    } catch (error) {
        console.error("Erro ao adicionar exercício ao treino:", error);

        return res.status(500).json({
            message: "Erro interno ao adicionar exercício ao treino."
        });
    }
};

// Listar exercícios de um treino
const listarExerciciosDoTreino = async (req, res) => {
    try {
        const treinoId = Number(req.params.id);

        if (!Number.isInteger(treinoId) || treinoId <= 0) {
            return res.status(400).json({
                message: "ID do treino inválido."
            });
        }

        const treino = await buscarTreinoDoPersonal(
            treinoId,
            req.usuario.id
        );

        if (!treino) {
            return res.status(404).json({
                message: "Treino não encontrado ou sem permissão de acesso."
            });
        }

        const exercicios = await prisma.treinoExercicio.findMany({
            where: { treinoId },
            include: {
                exercicio: true
            },
            orderBy: {
                ordem: "asc"
            }
        });

        return res.status(200).json({ exercicios });
    } catch (error) {
        console.error("Erro ao listar exercícios do treino:", error);

        return res.status(500).json({
            message: "Erro interno ao listar exercícios do treino."
        });
    }
};

// Atualizar exercício vinculado a um treino
const atualizarExercicioDoTreino = async (req, res) => {
    try {
        const treinoId = Number(req.params.id);
        const treinoExercicioId = Number(req.params.treinoExercicioId);
        const { series, repeticoes, carga, intervalo, observacoes, ordem } =
            req.body;

        if (
            !Number.isInteger(treinoId) ||
            treinoId <= 0 ||
            !Number.isInteger(treinoExercicioId) ||
            treinoExercicioId <= 0
        ) {
            return res.status(400).json({
                message: "ID do treino ou do exercício vinculado inválido."
            });
        }

        const treino = await buscarTreinoDoPersonal(
            treinoId,
            req.usuario.id
        );

        if (!treino) {
            return res.status(404).json({
                message: "Treino não encontrado ou sem permissão de acesso."
            });
        }

        const vinculo = await prisma.treinoExercicio.findFirst({
            where: {
                id: treinoExercicioId,
                treinoId
            }
        });

        if (!vinculo) {
            return res.status(404).json({
                message: "Exercício não encontrado neste treino."
            });
        }

        const dadosAtualizados = {};

        if (series !== undefined) {
            if (!Number.isInteger(series) || series <= 0) {
                return res.status(400).json({
                    message: "A quantidade de séries deve ser um inteiro positivo."
                });
            }
            dadosAtualizados.series = series;
        }

        if (repeticoes !== undefined) {
            if (!Number.isInteger(repeticoes) || repeticoes <= 0) {
                return res.status(400).json({
                    message: "A quantidade de repetições deve ser um inteiro positivo."
                });
            }
            dadosAtualizados.repeticoes = repeticoes;
        }

        if (carga !== undefined) {
            if (
                carga !== null &&
                (typeof carga !== "number" ||
                    !Number.isFinite(carga) ||
                    carga < 0)
            ) {
                return res.status(400).json({
                    message: "A carga deve ser um número maior ou igual a zero."
                });
            }
            dadosAtualizados.carga = carga;
        }

        if (intervalo !== undefined) {
            if (
                intervalo !== null &&
                (!Number.isInteger(intervalo) || intervalo < 0)
            ) {
                return res.status(400).json({
                    message: "O intervalo deve ser um inteiro maior ou igual a zero."
                });
            }
            dadosAtualizados.intervalo = intervalo;
        }

        if (ordem !== undefined) {
            if (
                ordem !== null &&
                (!Number.isInteger(ordem) || ordem < 0)
            ) {
                return res.status(400).json({
                    message: "A ordem deve ser um inteiro maior ou igual a zero."
                });
            }
            dadosAtualizados.ordem = ordem;
        }

        if (observacoes !== undefined) {
            if (
                observacoes !== null &&
                typeof observacoes !== "string"
            ) {
                return res.status(400).json({
                    message: "As observações devem ser um texto."
                });
            }
            dadosAtualizados.observacoes = observacoes;
        }

        if (Object.keys(dadosAtualizados).length === 0) {
            return res.status(400).json({
                message: "Informe pelo menos um campo para atualizar."
            });
        }

        const treinoExercicio = await prisma.treinoExercicio.update({
            where: {
                id: treinoExercicioId
            },
            data: dadosAtualizados,
            include: {
                exercicio: true
            }
        });

        return res.status(200).json({
            message: "Exercício do treino atualizado com sucesso.",
            treinoExercicio
        });
    } catch (error) {
        console.error("Erro ao atualizar exercício do treino:", error);

        return res.status(500).json({
            message: "Erro interno ao atualizar exercício do treino."
        });
    }
};

// Remover exercício de um treino
const removerExercicioDoTreino = async (req, res) => {
    try {
        const treinoId = Number(req.params.id);
        const treinoExercicioId = Number(req.params.treinoExercicioId);

        if (
            !Number.isInteger(treinoId) ||
            treinoId <= 0 ||
            !Number.isInteger(treinoExercicioId) ||
            treinoExercicioId <= 0
        ) {
            return res.status(400).json({
                message: "ID do treino ou do exercício vinculado inválido."
            });
        }

        const treino = await buscarTreinoDoPersonal(
            treinoId,
            req.usuario.id
        );

        if (!treino) {
            return res.status(404).json({
                message: "Treino não encontrado ou sem permissão de acesso."
            });
        }

        const vinculo = await prisma.treinoExercicio.findFirst({
            where: {
                id: treinoExercicioId,
                treinoId
            }
        });

        if (!vinculo) {
            return res.status(404).json({
                message: "Exercício não encontrado neste treino."
            });
        }

        await prisma.treinoExercicio.delete({
            where: {
                id: treinoExercicioId
            }
        });

        return res.status(200).json({
            message: "Exercício removido do treino com sucesso."
        });
    } catch (error) {
        console.error("Erro ao remover exercício do treino:", error);

        return res.status(500).json({
            message: "Erro interno ao remover exercício do treino."
        });
    }
};

// Atribuir treino a um aluno
const atribuirTreinoAoAluno = async (req, res) => {
    try {
        const treinoId = Number(req.params.id);
        const alunoId = Number(req.body.alunoId);

        if (!Number.isInteger(treinoId) || treinoId <= 0) {
            return res.status(400).json({
                message: "ID do treino inválido."
            });
        }

        if (!Number.isInteger(alunoId) || alunoId <= 0) {
            return res.status(400).json({
                message: "ID do aluno inválido."
            });
        }

        const treino = await buscarTreinoDoPersonal(
            treinoId,
            req.usuario.id
        );

        if (!treino) {
            return res.status(404).json({
                message: "Treino não encontrado ou sem permissão de acesso."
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
                message: "Aluno não encontrado ou não pertence a este Personal."
            });
        }

        const atribuicaoExistente = await prisma.alunoTreino.findUnique({
            where: {
                alunoId_treinoId: { alunoId, treinoId }
            }
        });

        if (atribuicaoExistente) {
            return res.status(409).json({
                message: "Este treino já está atribuído a este aluno."
            });
        }

        const atribuicao = await prisma.alunoTreino.create({
            data: { alunoId, treinoId },
            include: {
                aluno: {
                    select: { id: true, nome: true }
                }
            }
        });

        return res.status(201).json({
            message: "Treino atribuído ao aluno com sucesso.",
            atribuicao
        });
    } catch (error) {
        console.error("Erro ao atribuir treino ao aluno:", error);

        return res.status(500).json({
            message: "Erro interno ao atribuir treino ao aluno."
        });
    }
};

// Listar alunos que receberam um treino
const listarAlunosDoTreino = async (req, res) => {
    try {
        const treinoId = Number(req.params.id);

        if (!Number.isInteger(treinoId) || treinoId <= 0) {
            return res.status(400).json({
                message: "ID do treino inválido."
            });
        }

        const treino = await buscarTreinoDoPersonal(
            treinoId,
            req.usuario.id
        );

        if (!treino) {
            return res.status(404).json({
                message: "Treino não encontrado ou sem permissão de acesso."
            });
        }

        const atribuicoes = await prisma.alunoTreino.findMany({
            where: { treinoId },
            include: {
                aluno: {
                    select: { id: true, nome: true }
                }
            },
            orderBy: {
                atribuidoEm: "desc"
            }
        });

        return res.status(200).json({ atribuicoes });
    } catch (error) {
        console.error("Erro ao listar alunos do treino:", error);

        return res.status(500).json({
            message: "Erro interno ao listar alunos do treino."
        });
    }
};

// Remover a atribuição de um treino a um aluno
const removerTreinoDoAluno = async (req, res) => {
    try {
        const treinoId = Number(req.params.id);
        const alunoId = Number(req.params.alunoId);

        if (
            !Number.isInteger(treinoId) ||
            treinoId <= 0 ||
            !Number.isInteger(alunoId) ||
            alunoId <= 0
        ) {
            return res.status(400).json({
                message: "ID do treino ou do aluno inválido."
            });
        }

        const treino = await buscarTreinoDoPersonal(
            treinoId,
            req.usuario.id
        );

        if (!treino) {
            return res.status(404).json({
                message: "Treino não encontrado ou sem permissão de acesso."
            });
        }

        const atribuicao = await prisma.alunoTreino.findUnique({
            where: {
                alunoId_treinoId: { alunoId, treinoId }
            }
        });

        if (!atribuicao) {
            return res.status(404).json({
                message: "Este treino não está atribuído a este aluno."
            });
        }

        await prisma.alunoTreino.delete({
            where: { id: atribuicao.id }
        });

        return res.status(200).json({
            message: "Treino removido do aluno com sucesso."
        });
    } catch (error) {
        console.error("Erro ao remover treino do aluno:", error);

        return res.status(500).json({
            message: "Erro interno ao remover treino do aluno."
        });
    }
};

module.exports = {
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
};