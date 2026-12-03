import Pedido from "../models/pedido.model.js";
import Producto from "../models/producto.model.js";
import mongoose from "mongoose";


// CREAR PEDIDO
export const crearPedido = async (req, res) => {

    const productosDescontados = [];

    try {
        const { items } = req.body;

        if (req.usuario.rol !== "comun") {
            return res.status(403).json({
                mensaje: "No tienes permisos para realizar pedidos"
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                mensaje: "El pedido debe contener productos"
            });
        }

        // Validar los datos recibidos
        for (const item of items) {

            if (
                !item ||
                !mongoose.isValidObjectId(item.producto) ||
                !Number.isInteger(item.cantidad) ||
                item.cantidad <= 0
            ) {
                return res.status(400).json({
                    mensaje: "Los datos del producto no son válidos"
                });
            }
        }

        const itemsPedido = [];
        let total = 0;

        for (const item of items) {

            // Buscar el producto y descontar el stock
            const producto = await Producto.findOneAndUpdate(
                {
                    _id: item.producto,
                    stock: { $gte: item.cantidad }
                },
                {
                    $inc: { stock: -item.cantidad }
                },
                { new: true }
            );

            if (!producto) {
                const error = new Error(
                    "Producto inexistente o stock insuficiente"
                );

                error.status = 409;
                throw error;
            }

            productosDescontados.push({
                id: producto._id,
                cantidad: item.cantidad
            });

            itemsPedido.push({
                producto: producto._id,
                nombre: producto.nombre,
                imagen: producto.imagen,
                precio: producto.precio,
                cantidad: item.cantidad
            });

            total += producto.precio * item.cantidad;
        }

        const nuevoPedido = new Pedido({
            usuario: req.usuario._id,
            usuarioNombre: req.usuario.nombre,
            fecha: new Date(),
            items: itemsPedido,
            total: total,
            estado: "pendiente"
        });

        await nuevoPedido.save();

        return res.status(201).json({
            mensaje: "Pedido creado correctamente",
            pedido: nuevoPedido
        });

    } catch (error) {

        // Recuperar el stock si no se pudo crear el pedido
        try {
            for (const producto of productosDescontados) {
                await Producto.findByIdAndUpdate(
                    producto.id,
                    {
                        $inc: { stock: producto.cantidad }
                    }
                );
            }
        } catch (errorStock) {
            console.error("Error al recuperar stock:", errorStock);
        }

        res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : "Error al crear el pedido"
        });
    }
};


// OBTENER PEDIDOS
export const obtenerPedidos = async (req, res) => {
    try {

        let pedidos;

        if (req.usuario.rol === "admin") {

            pedidos = await Pedido.find()
                .sort({ fecha: -1 });

        } else {

            pedidos = await Pedido.find({
                usuario: req.usuario._id
            }).sort({ fecha: -1 });

        }

        res.status(200).json(pedidos);

    } catch (error) {
         console.error(error)
        res.status(500).json({
            mensaje: "Error al obtener los pedidos"
        });
    }
};


// OBTENER PEDIDO POR ID
export const obtenerPedidoPorId = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "El ID del pedido no es válido"
            });
        }

        const pedido = await Pedido.findById(id);

        if (!pedido) {
            return res.status(404).json({
                mensaje: "Pedido no encontrado"
            });
        }

        if (
            req.usuario.rol !== "admin" &&
            pedido.usuario.toString() !== req.usuario._id.toString()
        ) {
            return res.status(403).json({
                mensaje: "No tienes permisos para consultar este pedido"
            });
        }

        res.status(200).json(pedido);

    } catch (error) {
         console.error(error)
        res.status(500).json({
            mensaje: "Error al obtener el pedido"
        });
    }
};


// CANCELAR PEDIDO
export const cancelarPedido = async (req, res) => {

    const productosRestaurados = [];
    let pedidoCancelado = null;

    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "El ID del pedido no es válido"
            });
        }

        const pedido = await Pedido.findById(id);

        if (!pedido) {
            return res.status(404).json({
                mensaje: "Pedido no encontrado"
            });
        }

        if (
            req.usuario.rol !== "admin" &&
            pedido.usuario.toString() !== req.usuario._id.toString()
        ) {
            return res.status(403).json({
                mensaje: "No tienes permisos para cancelar este pedido"
            });
        }

        // Actualizar únicamente si todavía está pendiente
        pedidoCancelado = await Pedido.findOneAndUpdate(
            {
                _id: id,
                estado: "pendiente"
            },
            {
                estado: "cancelado",
                canceladoPor: req.usuario.rol === "admin"
                    ? "vendedor"
                    : "comprador",
                fechaCancelacion: new Date()
            },
            { new: true }
        );

        if (!pedidoCancelado) {
            return res.status(400).json({
                mensaje: "El pedido ya está cancelado"
            });
        }

        // Devolver el stock
        for (const item of pedidoCancelado.items) {

            const producto = await Producto.findByIdAndUpdate(
                item.producto,
                {
                    $inc: { stock: item.cantidad }
                }
            );

            if (producto) {
                productosRestaurados.push(item);
            }
        }

        res.status(200).json({
            mensaje: "Pedido cancelado correctamente",
            pedido: pedidoCancelado
        });

    } catch (error) {
         console.error(error)
        // Revertir los cambios si ocurre un error
        try {
            for (const item of productosRestaurados) {
                await Producto.findByIdAndUpdate(
                    item.producto,
                    {
                        $inc: { stock: -item.cantidad }
                    }
                );
            }

            if (pedidoCancelado) {
                await Pedido.findByIdAndUpdate(
                    pedidoCancelado._id,
                    {
                        estado: "pendiente",
                        canceladoPor: null,
                        fechaCancelacion: null
                    }
                );
            }
        } catch (errorStock) {
            console.error("Error al revertir cancelación:", errorStock);
        }

        res.status(500).json({
            mensaje: "Error al cancelar el pedido"
        });
    }
};


// ELIMINAR PEDIDO
export const eliminarPedido = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "El ID del pedido no es válido"
            });
        }

        const pedidoEliminado = await Pedido.findOneAndDelete({
            _id: id,
            estado: "cancelado"
        });

        if (!pedidoEliminado) {

            const pedido = await Pedido.findById(id);

            if (!pedido) {
                return res.status(404).json({
                    mensaje: "Pedido no encontrado"
                });
            }

            return res.status(400).json({
                mensaje: "Solo se pueden eliminar pedidos cancelados"
            });
        }

        res.status(200).json({
            mensaje: "Pedido eliminado correctamente"
        });

    } catch (error) {
         console.error(error)
        res.status(500).json({
            mensaje: "Error al eliminar el pedido"
        });
    }
};


