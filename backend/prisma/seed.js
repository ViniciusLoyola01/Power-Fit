/*
  Carga inicial do Power Fit.

  Cria as contas padrão de teste e alguns dados de exemplo.
  Pode ser executado mais de uma vez sem duplicar os registros.

    node prisma/seed.js
*/
require("dotenv/config");

const bcrypt = require("bcryptjs");
const prisma = require("../src/config/prisma");

const SENHA_PADRAO = "123456";

const EXERCICIOS_BASE = [
    {
        nome: "Supino reto com barra",
        grupoMuscular: "Peitoral",
        categoria: "Musculação",
        descricao: "Deitado no banco, empurre a barra a partir do peito até estender os braços."
    },
    {
        nome: "Supino inclinado com halteres",
        grupoMuscular: "Peitoral",
        categoria: "Musculação",
        descricao: "Banco inclinado a 45 graus, empurrando os halteres para cima."
    },
    {
        nome: "Tríceps pulley",
        grupoMuscular: "Tríceps",
        categoria: "Musculação",
        descricao: "Em pé, no cabo, estenda os cotovelos mantendo os braços junto ao corpo."
    },
    {
        nome: "Puxada frontal",
        grupoMuscular: "Costas",
        categoria: "Musculação",
        descricao: "Puxe a barra do cabo até a altura do peito, contraindo as costas."
    },
    {
        nome: "Rosca direta",
        grupoMuscular: "Bíceps",
        categoria: "Musculação",
        descricao: "Em pé, flexione os cotovelos levando a barra em direção aos ombros."
    },
    {
        nome: "Agachamento livre",
        grupoMuscular: "Pernas",
        categoria: "Musculação",
        descricao: "Com a barra apoiada nas costas, agache até a coxa ficar paralela ao chão."
    }
];

async function criarUsuario({ nome, email, tipo, senhaHash }) {
    return prisma.usuario.upsert({
        where: { email },
        update: { nome, senha: senhaHash, tipo, deveTrocarSenha: false },
        create: { nome, email, senha: senhaHash, tipo, deveTrocarSenha: false }
    });
}

async function main() {
    const senhaHash = await bcrypt.hash(SENHA_PADRAO, 10);

    // 1) Contas de teste (e-mails gravados em minúsculas, como o sistema faz)
    const personal = await criarUsuario({
        nome: "Personal Teste",
        email: "personal@teste.com",
        tipo: "PERSONAL",
        senhaHash
    });

    const usuarioAluno = await criarUsuario({
        nome: "Aluno Teste",
        email: "aluno@teste.com",
        tipo: "ALUNO",
        senhaHash
    });

    // 2) Cadastro do aluno de teste, vinculado ao Personal
    const dadosAluno = {
        nome: "Aluno Teste",
        personalId: personal.id,
        dataNascimento: new Date("2000-05-15"),
        telefone: "11999999999",
        objetivo: "Hipertrofia",
        observacoes: "Aluno de teste criado pela carga inicial do sistema."
    };

    const alunoExistente = await prisma.aluno.findFirst({
        where: { usuarioId: usuarioAluno.id }
    });

    const aluno = alunoExistente
        ? await prisma.aluno.update({
              where: { id: alunoExistente.id },
              data: dadosAluno
          })
        : await prisma.aluno.create({
              data: { ...dadosAluno, usuarioId: usuarioAluno.id }
          });

    // 3) Exercícios de exemplo
    const exercicios = {};

    for (const base of EXERCICIOS_BASE) {
        let registro = await prisma.exercicio.findFirst({
            where: { nome: base.nome }
        });

        if (!registro) {
            registro = await prisma.exercicio.create({ data: base });
        }

        exercicios[base.nome] = registro;
    }

    // 4) Treino de exemplo (o mesmo do enunciado do projeto)
    const NOME_TREINO = "Treino A - Peito e Tríceps";

    let treino = await prisma.treino.findFirst({
        where: { nome: NOME_TREINO, personalId: personal.id }
    });

    if (!treino) {
        treino = await prisma.treino.create({
            data: {
                personalId: personal.id,
                nome: NOME_TREINO,
                descricao: "Treino de exemplo para ganho de força e hipertrofia.",
                exercicios: {
                    create: [
                        {
                            exercicioId: exercicios["Supino reto com barra"].id,
                            series: 4,
                            repeticoes: 10,
                            carga: 40,
                            intervalo: 60,
                            observacoes: "Controle a descida da barra.",
                            ordem: 1
                        },
                        {
                            exercicioId: exercicios["Supino inclinado com halteres"].id,
                            series: 3,
                            repeticoes: 12,
                            carga: 14,
                            intervalo: 60,
                            ordem: 2
                        },
                        {
                            exercicioId: exercicios["Tríceps pulley"].id,
                            series: 3,
                            repeticoes: 12,
                            carga: 25,
                            intervalo: 45,
                            ordem: 3
                        }
                    ]
                }
            }
        });
    }

    // 5) Atribuição do treino ao aluno de teste
    await prisma.alunoTreino.upsert({
        where: {
            alunoId_treinoId: { alunoId: aluno.id, treinoId: treino.id }
        },
        update: {},
        create: { alunoId: aluno.id, treinoId: treino.id }
    });

    // 6) Anamnese de exemplo
    const totalAnamneses = await prisma.anamnese.count({
        where: { alunoId: aluno.id }
    });

    if (totalAnamneses === 0) {
        await prisma.anamnese.create({
            data: {
                alunoId: aluno.id,
                objetivo: "Hipertrofia e ganho de força",
                historicoAtividadeFisica:
                    "Pratica musculação há 6 meses, 3 vezes por semana.",
                restricoes: "Nenhuma restrição médica informada.",
                observacoes: "Prefere treinos de até 60 minutos."
            }
        });
    }

    // 7) Avaliações físicas de exemplo (formam o histórico)
    const totalAvaliacoes = await prisma.avaliacao.count({
        where: { alunoId: aluno.id }
    });

    if (totalAvaliacoes === 0) {
        await prisma.avaliacao.createMany({
            data: [
                {
                    alunoId: aluno.id,
                    peso: 78.5,
                    altura: 1.78,
                    percentualGordura: 18.5,
                    braco: 33,
                    cintura: 84,
                    quadril: 98,
                    coxa: 57,
                    observacoes: "Avaliação inicial.",
                    data: new Date("2026-09-01")
                },
                {
                    alunoId: aluno.id,
                    peso: 80.2,
                    altura: 1.78,
                    percentualGordura: 17.2,
                    braco: 34.5,
                    cintura: 83,
                    quadril: 99,
                    coxa: 58.5,
                    observacoes: "Reavaliação após 2 meses de treino.",
                    data: new Date("2026-11-01")
                }
            ]
        });
    }

    console.log("Carga inicial concluída com sucesso.");
    console.log("Personal: personal@teste.com / senha 123456");
    console.log("Aluno:    aluno@teste.com    / senha 123456");
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (error) => {
        console.error("Erro na carga inicial:", error);
        await prisma.$disconnect();
        process.exit(1);
    });