
import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 100
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        maxlength: 254,
        match: /^\S+@\S+\.\S+$/
    },

    password: {
        type: String,
        required: true,
        minlength: 6,
        select: false
    },

    rol: {
        type: String,
        enum: ["admin", "comun"],
        default: "comun"
    }

}, {
    timestamps: true
});

const Usuario = mongoose.model("Usuario", usuarioSchema);

export default Usuario;
