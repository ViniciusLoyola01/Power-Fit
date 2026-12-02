const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");

// Cadastrar aluno

async function cadastrarAluno(req, res) {
    try {
        const {
            nome,
            email,
            dataNascimento,
            telefone,
            objetivo,
            observacoes
        } = req.body;

        // Validar nome
        if (!nome || typeof nome !== "string" || !nome.trim()) {
            return res.status(400).json({
                message: "O nome do aluno é obrigatório."
            });
        }

        // Validar e-mail
        if (
            !email ||
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                message: "Informe um e-mail válido."
            });
        }

        // Validar data de nascimento
        let nascimento = null;

        if (dataNascimento) {
            nascimento = new Date(dataNascimento);

            if (Number.isNaN(nascimento.getTime())) {
                return res.status(400).json({
                    message: "A data de nascimento é inválida."
                });
            }
        }

        // Normalizar e-mail
        const emailNormalizado = email.trim().toLowerCase();

        // Verificar se o e-mail já está cadastrado
        const usuarioExistente = await prisma.usuario.findUnique({
            where: {
                email: emailNormalizado
            }
        });

        if (usuarioExistente) {
            return res.status(409).json({
                message: "Este e-mail já está cadastrado."
            });
        }

        // Criptografar senha inicial
        const senhaCriptografada = await bcrypt.hash("123", 10);

        // Criar usuário e aluno na mesma transação
        const resultado = await prisma.$transaction(async (tx) => {

            const usuario = await tx.usuario.create({
                data: {
                    nome: nome.trim(),
                    email: emailNormalizado,
                    senha: senhaCriptografada,
                    tipo: "ALUNO",
                    deveTrocarSenha: true
                }
            });

            const aluno = await tx.aluno.create({
                data: {
                    nome: nome.trim(),
                    usuarioId: usuario.id,
                    personalId: req.usuario.id,
                    dataNascimento: nascimento,
                    telefone: telefone || null,
                    objetivo: objetivo || null,
                    observacoes: observacoes || null
                }
            });

            return { aluno, usuario };
        });

        return res.status(201).json({
            message: "Aluno e conta de acesso cadastrados com sucesso.",
            aluno: resultado.aluno,
            usuario: {
                id: resultado.usuario.id,
                nome: resultado.usuario.nome,
                email: resultado.usuario.email,
                tipo: resultado.usuario.tipo,
                precisaTrocarSenha: resultado.usuario.deveTrocarSenha
            }
        });

    } catch (error) {
        console.error("Erro ao cadastrar aluno:", error);

        // Duplicidade de e-mail
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Este e-mail já está cadastrado."
            });
        }

        return res.status(500).json({
            message: "Erro interno ao cadastrar aluno."
        });
    }
}


// Listar alunos do personal autenticado

async function listarAlunos(req, res) {
    try {
        const alunos = await prisma.aluno.findMany({
            where: {
                personalId: req.usuario.id
            },
            include: {
                usuario: {
                    select: {
                        id: true,
                        nome: true,
                        email: true
                    }
                }
            },
            orderBy: {
                nome: "asc"
            }
        });

        return res.status(200).json({
            message: "Alunos consultados com sucesso.",
            total: alunos.length,
            alunos
        });
    } catch (error) {
        console.error("Erro ao listar alunos:", error);

        return res.status(500).json({
            message: "Erro interno ao listar alunos."
        });
    }
}

// Buscar um aluno específico pelo ID
async function buscarAlunoPorId(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID do aluno invalido."
            });
        }

        const aluno = await prisma.aluno.findFirst({
            where: {
                id: id,
                personalId: req.usuario.id
            }
        });

        if (!aluno) {
            return res.status(404).json({
                message: "Aluno nao encontrado."
            });
        }

        return res.status(200).json({
            message: "Aluno consultado com sucesso.",
            aluno
        });
    } catch (error) {
        console.error("Erro ao buscar aluno:", error);

        return res.status(500).json({
            message: "Erro interno ao consultar aluno."
        });
    }
}

// Atualizar dados de um aluno
async function atualizarAluno(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID do aluno invalido."
            });
        }

        const alunoExistente = await prisma.aluno.findFirst({
            where: {
                id: id,
                personalId: req.usuario.id
            }
        });

        if (!alunoExistente) {
            return res.status(404).json({
                message: "Aluno nao encontrado."
            });
        }

        const {
            nome,
            email,
            dataNascimento,
            telefone,
            objetivo,
            observacoes
        } = req.body;

        const dadosAtualizados = {};

        if (nome !== undefined) {
            if (
                typeof nome !== "string" ||
                !nome.trim()
            ) {
                return res.status(400).json({
                    message: "O nome do aluno nao pode ficar vazio."
                });
            }

            dadosAtualizados.nome = nome.trim();
        }

        if (dataNascimento !== undefined) {
            if (dataNascimento === null || dataNascimento === "") {
                dadosAtualizados.dataNascimento = null;
            } else {
                const nascimento = new Date(dataNascimento);

                if (Number.isNaN(nascimento.getTime())) {
                    return res.status(400).json({
                        message: "A data de nascimento e invalida."
                    });
                }

                dadosAtualizados.dataNascimento = nascimento;
            }
        }

        if (telefone !== undefined) {
            dadosAtualizados.telefone = telefone || null;
        }

        if (objetivo !== undefined) {
            dadosAtualizados.objetivo = objetivo || null;
        }

        if (observacoes !== undefined) {
            dadosAtualizados.observacoes = observacoes || null;
        }

        
        let emailNormalizado = null;

        if (email !== undefined && email !== null && String(email).trim() !== "") {
            if (
                typeof email !== "string" ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            ) {
                return res.status(400).json({
                    message: "Informe um e-mail valido."
                });
            }

            emailNormalizado = email.trim().toLowerCase();

            const emailEmUso = await prisma.usuario.findUnique({
                where: {
                    email: emailNormalizado
                }
            });

            if (emailEmUso && emailEmUso.id !== alunoExistente.usuarioId) {
                return res.status(409).json({
                    message: "Este e-mail ja esta cadastrado."
                });
            }
        }

        // Senha inicial 
        const criarConta = Boolean(emailNormalizado && !alunoExistente.usuarioId);
        const senhaInicial = criarConta ? await bcrypt.hash("123", 10) : null;

        const aluno = await prisma.$transaction(async (tx) => {
            if (criarConta) {
                const usuario = await tx.usuario.create({
                    data: {
                        nome: dadosAtualizados.nome || alunoExistente.nome,
                        email: emailNormalizado,
                        senha: senhaInicial,
                        tipo: "ALUNO",
                        deveTrocarSenha: true
                    }
                });

                dadosAtualizados.usuarioId = usuario.id;
            } else if (alunoExistente.usuarioId) {
                
                const dadosUsuario = {};

                if (dadosAtualizados.nome) {
                    dadosUsuario.nome = dadosAtualizados.nome;
                }

                if (emailNormalizado) {
                    dadosUsuario.email = emailNormalizado;
                }

                if (Object.keys(dadosUsuario).length > 0) {
                    await tx.usuario.update({
                        where: {
                            id: alunoExistente.usuarioId
                        },
                        data: dadosUsuario
                    });
                }
            }

            return tx.aluno.update({
                where: {
                    id: id
                },
                data: dadosAtualizados,
                include: {
                    usuario: {
                        select: {
                            id: true,
                            nome: true,
                            email: true
                        }
                    }
                }
            });
        });

        return res.status(200).json({
            message: criarConta
                ? "Aluno atualizado. Acesso criado com o e-mail informado e senha inicial 123."
                : "Aluno atualizado com sucesso.",
            contaCriada: criarConta,
            aluno
        });
    } catch (error) {
        console.error("Erro ao atualizar aluno:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Este e-mail ja esta cadastrado."
            });
        }

        return res.status(500).json({
            message: "Erro interno ao atualizar aluno."
        });
    }
}

// Excluir um aluno do personal autenticado
async function excluirAluno(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID do aluno invalido."
            });
        }

        const aluno = await prisma.aluno.findFirst({
            where: {
                id: id,
                personalId: req.usuario.id
            }
        });

        if (!aluno) {
            return res.status(404).json({
                message: "Aluno nao encontrado."
            });
        }

        await prisma.$transaction(async (tx) => {
            await tx.aluno.delete({
                where: {
                    id: aluno.id
                }
            });

            if (aluno.usuarioId) {
                await tx.usuario.delete({
                    where: {
                        id: aluno.usuarioId
                    }
                });
            }
        });

        return res.status(200).json({
            message: "Aluno excluido com sucesso."
        });
    } catch (error) {
        console.error("Erro ao excluir aluno:", error);

        if (error.code === "P2003") {
            return res.status(409).json({
                message: "Nao foi possivel excluir: o aluno possui treinos, anamneses ou avaliacoes vinculados."
            });
        }

        return res.status(500).json({
            message: "Erro interno ao excluir aluno."
        });
    }
}

module.exports = {
    cadastrarAluno,
    listarAlunos,
    buscarAlunoPorId,
    atualizarAluno,
    excluirAluno
};