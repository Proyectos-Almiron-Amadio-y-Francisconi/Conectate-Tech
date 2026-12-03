
import jwt from "jsonwebtoken";
import Usuario from "../models/usuario.model.js";

export const verificarToken = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith("Bearer ")) {
            return res.status(401).json({
                mensaje: "Debes iniciar sesión"
            });
        }

        const token = authorization.split(" ")[1];

        const datos = jwt.verify(token, process.env.JWT_SECRET);

        const usuario = await Usuario.findById(datos.id);

        if (!usuario) {
            return res.status(401).json({
                mensaje: "Usuario no encontrado"
            });
        }

        req.usuario = usuario;

        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                mensaje: "La sesión ha expirado"
            });
        }

        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                mensaje: "Token inválido"
            });
        }

        res.status(500).json({
            mensaje: "Error al verificar la autenticación"
        });
    }
};
