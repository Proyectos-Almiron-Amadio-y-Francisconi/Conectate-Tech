
import mongoose from "mongoose";

const productoSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: [true, "El nombre es obligatorio"],
            trim: true,
            minlength: 3
        },

        categoria: {
            type: String,
            required: [true, "La categoría es obligatoria"],
            trim: true
        },

        precio: {
            type: Number,
            required: [true, "El precio es obligatorio"],
            min: [0.01, "El precio debe ser mayor a cero"]
        },

        descripcion: {
            type: String,
            required: [true, "La descripción es obligatoria"],
            trim: true,
            minlength: 10
        },

        imagen: {
            type: String,
            default: ""
        },

        stock: {
            type: Number,
            required: true,
            min: [0, "El stock no puede ser negativo"],
            validate: {
                validator: Number.isInteger,
                message: "El stock debe ser un número entero"
            }
        }
    },
    {
        timestamps: true
    }
);

const Producto = mongoose.model("Producto", productoSchema);

export default Producto;
