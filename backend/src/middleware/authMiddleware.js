
const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Token de autenticacao nao informado."
        });
    }

    const partes = authHeader.split(" ");

    if (partes.length !== 2 || partes[0] !== "Bearer") {
        return res.status(401).json({
            message: "Formato do token invalido."
        });
    }

    const token = partes[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = {
            id: decoded.id,
            tipo: decoded.tipo
        };

        next();
    } catch (error) {
        return res.status(401).json({
            message: "Token invalido ou expirado."
        });
    }
}

module.exports = authMiddleware;
