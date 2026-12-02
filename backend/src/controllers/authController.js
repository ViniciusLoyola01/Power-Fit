const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");

async function register(req, res) {
  try {
    const { nome, email, senha, tipo } = req.body;

    if (!nome || !email || !senha || !tipo) {
      return res.status(400).json({
        message: "Nome, email, senha e tipo sao obrigatorios.",
      });
    }

    if (!["PERSONAL", "ALUNO"].includes(tipo)) {
      return res.status(400).json({
        message: "Tipo de usuario invalido.",
      });
    }

    const usuarioExistente = await prisma.usuario.findUnique({
      where: {
        email,
      },
    });

    if (usuarioExistente) {
      return res.status(409).json({
        message: "Este email ja esta cadastrado.",
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const usuario = await prisma.usuario.create({
      data: {
        nome,
        email,
        senha: senhaHash,
        tipo,
      },
    });

    return res.status(201).json({
      message: "Usuario cadastrado com sucesso.",
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo,
      },
    });
  } catch (error) {
    console.error("Erro ao cadastrar usuario:", error);

    return res.status(500).json({
      message: "Erro interno do servidor.",
    });
  }
}

async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        message: "Email e senha sao obrigatorios.",
      });
    }

    const emailInformado = String(email).trim();

    let usuario = await prisma.usuario.findUnique({
      where: {
        email: emailInformado,
      },
    });

    if (!usuario) {
      usuario = await prisma.usuario.findUnique({
        where: {
          email: emailInformado.toLowerCase(),
        },
      });
    }

    if (!usuario) {
      return res.status(401).json({
        message: "Email ou senha invalidos.",
      });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({
        message: "Email ou senha invalidos.",
      });
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        tipo: usuario.tipo,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      message: "Login realizado com sucesso.",
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo,
        precisaTrocarSenha: usuario.deveTrocarSenha,
      },
    });
  } catch (error) {
    console.error("Erro ao realizar login:", error);

    return res.status(500).json({
      message: "Erro interno do servidor.",
    });
  }
}

// Troca de senha do usuário autenticado
async function trocarSenha(req, res) {
  try {
    const { senhaAtual, novaSenha } = req.body;

    if (!senhaAtual || !novaSenha) {
      return res.status(400).json({
        message: "Informe a senha atual e a nova senha.",
      });
    }

    if (typeof novaSenha !== "string" || novaSenha.length < 6) {
      return res.status(400).json({
        message: "A nova senha deve ter pelo menos 6 caracteres.",
      });
    }

    if (novaSenha === senhaAtual) {
      return res.status(400).json({
        message: "A nova senha deve ser diferente da senha atual.",
      });
    }

    const usuario = await prisma.usuario.findUnique({
      where: {
        id: req.usuario.id,
      },
    });

    if (!usuario) {
      return res.status(404).json({
        message: "Usuario nao encontrado.",
      });
    }

    const senhaValida = await bcrypt.compare(senhaAtual, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({
        message: "A senha atual esta incorreta.",
      });
    }

    const novaSenhaHash = await bcrypt.hash(novaSenha, 10);

    await prisma.usuario.update({
      where: {
        id: usuario.id,
      },
      data: {
        senha: novaSenhaHash,
        deveTrocarSenha: false,
      },
    });

    return res.status(200).json({
      message: "Senha alterada com sucesso.",
    });
  } catch (error) {
    console.error("Erro ao trocar senha:", error);

    return res.status(500).json({
      message: "Erro interno do servidor.",
    });
  }
}

module.exports = {
  register,
  login,
  trocarSenha,
};