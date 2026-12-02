
function autorizarTipo(...tiposPermitidos) {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({
                message: "Autenticacao necessaria."
            });
        }

        if (!tiposPermitidos.includes(req.usuario.tipo)) {
            return res.status(403).json({
                message: "Voce nao tem permissao para acessar este recurso."
            });
        }

        next();
    };
}

module.exports = autorizarTipo;
