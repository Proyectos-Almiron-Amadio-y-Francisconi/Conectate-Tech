
import mongoose from "mongoose";

const itemPedidoSchema = new mongoose.Schema(
    {
        producto: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Producto",
            required: true
        },

        nombre: {
            type: String,
            required: true
        },

        imagen: {
            type: String,
            default: ""
        },

        precio: {
            type: Number,
            required: true,
            min: 0
        },

        cantidad: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: "La cantidad debe ser un número entero"
            }
        }
    },
    {
        _id: false
    }
);

const pedidoSchema = new mongoose.Schema(
    {
        usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Usuario",
            required: true
        },

        usuarioNombre: {
            type: String,
            required: true
        },

        fecha: {
            type: Date,
            default: Date.now
        },

        items: {
            type: [itemPedidoSchema],
            required: true,
            validate: {
                validator: items => items.length > 0,
                message: "El pedido debe contener al menos un producto"
            }
        },

        total: {
            type: Number,
            required: true,
            min: 0
        },

        estado: {
            type: String,
            enum: ["pendiente", "cancelado"],
            default: "pendiente"
        },

        canceladoPor: {
            type: String,
            enum: ["comprador", "vendedor"],
            default: null
        },

        fechaCancelacion: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const Pedido = mongoose.model("Pedido", pedidoSchema);

export default Pedido;
