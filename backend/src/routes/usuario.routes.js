
import express from "express";

import {
    registrarUsuario,
    iniciarSesion,
    obtenerUsuarios,
    obtenerUsuarioPorId,
    actualizarUsuario,
    eliminarUsuario,
    obtenerPerfil
} from "../controllers/usuario.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarAdmin } from "../middlewares/rol.middleware.js";

const router = express.Router();

// Rutas públicas
router.post("/registro", registrarUsuario);
router.post("/login", iniciarSesion);

// Perfil del usuario autenticado
router.get("/perfil", verificarToken, obtenerPerfil);

// Rutas para usuarios autenticados
router.get("/:id", verificarToken, obtenerUsuarioPorId);
router.put("/:id", verificarToken, actualizarUsuario);

// Rutas exclusivas del administrador
router.get("/", verificarToken, verificarAdmin, obtenerUsuarios);
router.delete("/:id", verificarToken, verificarAdmin, eliminarUsuario);

export default router;
