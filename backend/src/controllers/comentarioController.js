const prisma = require("../config/prisma");

const TIPOS_VALIDOS = ["EVOLUCAO", "DUVIDA"];

// Enviar comentário atualização de evolução ou dúvida ao Personal
async function enviarComentario(req, res) {
    try {
        const { tipo, mensagem } = req.body;

        if (!TIPOS_VALIDOS.includes(tipo)) {
            return res.status(400).json({
                message: "Tipo de comentário inválido."
            });
        }

        if (typeof mensagem !== "string" || mensagem.trim().length < 3) {
            return res.status(400).json({
                message: "Escreva uma mensagem com pelo menos 3 caracteres."
            });
        }

        if (mensagem.trim().length > 1000) {
            return res.status(400).json({
                message: "A mensagem deve ter no máximo 1000 caracteres."
            });
        }

        const aluno = await prisma.aluno.findFirst({
            where: {
                usuarioId: req.usuario.id
            }
        });

        if (!aluno) {
            return res.status(404).json({
                message: "Cadastro de aluno não encontrado para este usuário."
            });
        }

        const comentario = await prisma.comentario.create({
            data: {
                alunoId: aluno.id,
                tipo,
                mensagem: mensagem.trim()
            }
        });

        return res.status(201).json({
            message: "Comentário enviado ao seu Personal!",
            comentario
        });
    } catch (error) {
        console.error("Erro ao enviar comentário:", error);

        return res.status(500).json({
            message: "Erro interno ao enviar comentário."
        });
    }
}

// ALUNO: listar os comentários que ele mesmo enviou
async function listarMeusComentarios(req, res) {
    try {
        const aluno = await prisma.aluno.findFirst({
            where: {
                usuarioId: req.usuario.id
            }
        });

        if (!aluno) {
            return res.status(404).json({
                message: "Cadastro de aluno não encontrado para este usuário."
            });
        }

        const comentarios = await prisma.comentario.findMany({
            where: {
                alunoId: aluno.id
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({ comentarios });
    } catch (error) {
        console.error("Erro ao listar comentários do aluno:", error);

        return res.status(500).json({
            message: "Erro interno ao listar seus comentários."
        });
    }
}

// PERSONAL: listar comentários dos alunos dele
async function listarComentarios(req, res) {
    try {
        const comentarios = await prisma.comentario.findMany({
            where: {
                aluno: {
                    personalId: req.usuario.id
                }
            },
            include: {
                aluno: {
                    select: { id: true, nome: true }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            total: comentarios.length,
            naoLidos: comentarios.filter((item) => !item.lido).length,
            comentarios
        });
    } catch (error) {
        console.error("Erro ao listar comentários:", error);

        return res.status(500).json({
            message: "Erro interno ao listar comentários."
        });
    }
}

// PERSONAL: marcar comentário como lido (ou voltar para não lido)
async function marcarComoLido(req, res) {
    try {
        const id = Number(req.params.id);
        const lido = req.body.lido === undefined ? true : req.body.lido;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID do comentário inválido."
            });
        }

        if (typeof lido !== "boolean") {
            return res.status(400).json({
                message: "O campo lido deve ser verdadeiro ou falso."
            });
        }

        const existente = await prisma.comentario.findFirst({
            where: {
                id,
                aluno: {
                    personalId: req.usuario.id
                }
            }
        });

        if (!existente) {
            return res.status(404).json({
                message: "Comentário não encontrado."
            });
        }

        const comentario = await prisma.comentario.update({
            where: { id },
            data: { lido }
        });

        return res.status(200).json({
            message: lido
                ? "Comentário marcado como lido."
                : "Comentário marcado como não lido.",
            comentario
        });
    } catch (error) {
        console.error("Erro ao atualizar comentário:", error);

        return res.status(500).json({
            message: "Erro interno ao atualizar comentário."
        });
    }
}

module.exports = {
    enviarComentario,
    listarMeusComentarios,
    listarComentarios,
    marcarComoLido
};
