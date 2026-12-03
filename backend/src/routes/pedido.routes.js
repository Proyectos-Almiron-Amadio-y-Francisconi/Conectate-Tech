
import express from "express";

import {
    crearPedido,
    obtenerPedidos,
    obtenerPedidoPorId,
    cancelarPedido,
    eliminarPedido
} from "../controllers/pedido.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarAdmin } from "../middlewares/rol.middleware.js";

const router = express.Router();

// Rutas para usuarios autenticados
router.post("/", verificarToken, crearPedido);
router.get("/", verificarToken, obtenerPedidos);
router.get("/:id", verificarToken, obtenerPedidoPorId);
router.put("/:id/cancelar", verificarToken, cancelarPedido);

// Ruta exclusiva del administrador
router.delete("/:id", verificarToken, verificarAdmin, eliminarPedido);

export default router;
