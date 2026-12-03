
import Producto from "../models/producto.model.js";
import mongoose from "mongoose";
import Pedido from "../models/pedido.model.js";

// GET: obtener todos los productos
export const obtenerProductos = async (req, res) => {
    try {
        const productos = await Producto.find().sort({ createdAt: -1 });

        res.status(200).json(productos);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener los productos",
            error: error.message
        });
    }
};


// GET: obtener un producto por su ID
export const obtenerProductoPorId = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "El ID del producto no es válido"
            });
        }

        const producto = await Producto.findById(id);

        if (!producto) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.status(200).json(producto);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener el producto",
            error: error.message
        });
    }
};


// POST: crear un producto
export const crearProducto = async (req, res) => {
    try {
        const {
            nombre,
            categoria,
            precio,
            descripcion,
            imagen,
            stock
        } = req.body;

        const nuevoProducto = new Producto({
            nombre,
            categoria,
            precio,
            descripcion,
            imagen,
            stock
        });

        const productoGuardado = await nuevoProducto.save();

        res.status(201).json({
            mensaje: "Producto creado correctamente",
            producto: productoGuardado
        });

    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                mensaje: "Los datos del producto no son válidos",
                error: error.message
            });
        }

        res.status(500).json({
            mensaje: "Error al crear el producto",
            error: error.message
        });
    }
};


// PUT: actualizar un producto
export const actualizarProducto = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "El ID del producto no es válido"
            });
        }

        const {
            nombre,
            categoria,
            precio,
            descripcion,
            imagen,
            stock
        } = req.body;

        const datosActualizados = {
            nombre,
            categoria,
            precio,
            descripcion,
            imagen,
            stock
        };

        // Eliminar propiedades que no fueron enviadas
        Object.keys(datosActualizados).forEach((campo) => {
            if (datosActualizados[campo] === undefined) {
                delete datosActualizados[campo];
            }
        });

        if (Object.keys(datosActualizados).length === 0) {
            return res.status(400).json({
                mensaje: "No se enviaron datos para actualizar"
            });
        }

        const productoActualizado = await Producto.findByIdAndUpdate(
            id,
            datosActualizados,
            {
                new: true,
                runValidators: true
            }
        );

        if (!productoActualizado) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.status(200).json({
            mensaje: "Producto actualizado correctamente",
            producto: productoActualizado
        });

    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                mensaje: "Los datos enviados no son válidos",
                error: error.message
            });
        }

        res.status(500).json({
            mensaje: "Error al actualizar el producto",
            error: error.message
        });
    }
};


// DELETE: eliminar un producto
export const eliminarProducto = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "El ID del producto no es válido"
            });
        }
        const pedidoPendiente = await Pedido.exists({
    estado: "pendiente",
    "items.producto": id
});

if (pedidoPendiente) {
    return res.status(409).json({
        mensaje: "No se puede eliminar un producto asociado a pedidos pendientes"
    });
}

        const productoEliminado = await Producto.findByIdAndDelete(id);

        if (!productoEliminado) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.status(200).json({
            mensaje: "Producto eliminado correctamente",
            producto: productoEliminado
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al eliminar el producto",
            error: error.message
        });
    }
};
