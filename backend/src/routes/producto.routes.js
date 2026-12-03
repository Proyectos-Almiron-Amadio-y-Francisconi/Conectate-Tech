
import express from "express";

import {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} from "../controllers/producto.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarAdmin } from "../middlewares/rol.middleware.js";

const router = express.Router();

// Rutas públicas
router.get("/", obtenerProductos);
router.get("/:id", obtenerProductoPorId);

// Rutas protegidas
router.post("/", verificarToken, verificarAdmin, crearProducto);
router.put("/:id", verificarToken, verificarAdmin, actualizarProducto);
router.delete("/:id", verificarToken, verificarAdmin, eliminarProducto);

export default router;

