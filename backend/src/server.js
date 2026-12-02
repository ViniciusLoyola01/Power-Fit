require("dotenv/config");

const express = require("express");
const cors = require("cors");
const prisma = require("./config/prisma");

const authRoutes = require("./routes/authRoutes");
const alunoRoutes = require("./routes/alunoRoutes");
const exercicioRoutes = require("./routes/exercicioRoutes");
const treinoRoutes = require("./routes/treinoRoutes");
const meusTreinosRoutes = require("./routes/meusTreinosRoutes");
const comentarioRoutes = require("./routes/comentarioRoutes");

const authMiddleware = require("./middleware/authMiddleware");
const autorizarTipo = require("./middleware/autorizarTipo");

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração CORS
app.use(cors({
    origin: (origin, callback) => {
        const permitido =
            !origin ||
            /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+):517\d$/.test(origin);

        callback(null, permitido);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Middleware para receber JSON
app.use(express.json());

// Rotas da API
app.use("/api/auth", authRoutes);
app.use("/api/alunos", alunoRoutes);
app.use("/api/exercicios", exercicioRoutes);
app.use("/api/treinos", treinoRoutes);
app.use("/api/meus-treinos", meusTreinosRoutes);
app.use("/api/comentarios", comentarioRoutes);

// Verificar API e conexão com banco
app.get("/api/health", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        return res.status(200).json({
            status: "ok",
            message: "API funcionando!",
            database: "conectado"
        });
    } catch (error) {
        console.error("Erro ao conectar ao banco:", error);

        return res.status(500).json({
            status: "erro",
            message: "API funcionando, mas o banco não está conectado."
        });
    }
});

// Verificar usuário autenticado
app.get("/api/auth/me", authMiddleware, (req, res) => {
    return res.status(200).json({
        message: "Acesso autorizado!",
        usuario: req.usuario
    });
});

// Rota de teste para Personal
app.get(
    "/api/personal/teste",
    authMiddleware,
    autorizarTipo("PERSONAL"),
    (req, res) => {
        return res.status(200).json({
            message: "Acesso permitido para PERSONAL!",
            usuario: req.usuario
        });
    }
);

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});