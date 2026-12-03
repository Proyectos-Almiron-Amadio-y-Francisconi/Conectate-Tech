
import Usuario from "../models/usuario.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Pedido from "../models/pedido.model.js";

// REGISTRAR USUARIO
export const registrarUsuario = async (req, res) => {
    try {
        const { nombre, email, password } = req.body;

        if (!nombre || !email || !password) {
            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios"
            });
        }

        if (typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                mensaje: "La contraseña debe tener al menos 6 caracteres"
            });
        }

        const usuarioExistente = await Usuario.findOne({ email });

        if (usuarioExistente) {
            return res.status(409).json({
                mensaje: "El email ya está registrado"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const nuevoUsuario = new Usuario({
            nombre,
            email,
            password: passwordHash,
            rol: "comun"
        });

        await nuevoUsuario.save();

        res.status(201).json({
            mensaje: "Usuario registrado correctamente",
            usuario: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: "El email ya está registrado"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                mensaje: "Los datos ingresados no son válidos"
            });
        }

        res.status(500).json({
            mensaje: "Error al registrar el usuario"
        });
    }
};

// INICIAR SESIÓN
export const iniciarSesion = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                mensaje: "El email y la contraseña son obligatorios"
            });
        }

        const usuario = await Usuario.findOne({ email })
            .select("+password");

        if (!usuario) {
            return res.status(401).json({
                mensaje: "Credenciales incorrectas"
            });
        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: "Credenciales incorrectas"
            });
        }

        const token = jwt.sign(
            {
                id: usuario._id,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        );

        res.status(200).json({
            mensaje: "Inicio de sesión exitoso",
            token,
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
         console.error(error)
        res.status(500).json({
            mensaje: "Error al iniciar sesión"
        });
    }
};


// OBTENER TODOS LOS USUARIOS
export const obtenerUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuario.find();

        res.status(200).json(usuarios);

    } catch (error) {
         console.error(error)
        res.status(500).json({
            mensaje: "Error al obtener los usuarios"
        });
    }
};


// OBTENER USUARIO POR ID
export const obtenerUsuarioPorId = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "El ID del usuario no es válido"
            });
        }

        if (
            req.usuario.rol !== "admin" &&
            req.usuario._id.toString() !== id
        ) {
            return res.status(403).json({
                mensaje: "No tienes permisos para consultar este usuario"
            });
        }

        const usuario = await Usuario.findById(id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });
        }

        res.status(200).json(usuario);

    } catch (error) {
         console.error(error)
        res.status(500).json({
            mensaje: "Error al obtener el usuario"
        });
    }
};


// ACTUALIZAR USUARIO
export const actualizarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, email, password, rol } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "El ID del usuario no es válido"
            });
        }

        if (
            req.usuario.rol !== "admin" &&
            req.usuario._id.toString() !== id
        ) {
            return res.status(403).json({
                mensaje: "No tienes permisos para modificar este usuario"
            });
        }

        const datosActualizados = {};

        if (nombre !== undefined) {
            datosActualizados.nombre = nombre;
        }

        if (email !== undefined) {
            datosActualizados.email = email;
        }

        if (password !== undefined) {

            if (typeof password !== "string" || password.length < 6) {
                return res.status(400).json({
                    mensaje: "La contraseña debe tener al menos 6 caracteres"
                });
            }

            datosActualizados.password = await bcrypt.hash(password, 10);
        }

        if (rol !== undefined) {

            if (req.usuario.rol !== "admin") {
                return res.status(403).json({
                    mensaje: "No tienes permisos para modificar el rol"
                });
            }

            datosActualizados.rol = rol;
        }

        if (Object.keys(datosActualizados).length === 0) {
            return res.status(400).json({
                mensaje: "No se enviaron datos para actualizar"
            });
        }

        const usuarioActualizado = await Usuario.findByIdAndUpdate(
            id,
            datosActualizados,
            {
                new: true,
                runValidators: true
            }
        );

        if (!usuarioActualizado) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });
        }

        res.status(200).json({
            mensaje: "Usuario actualizado correctamente",
            usuario: usuarioActualizado
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: "El email ya está registrado"
            });
        }

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                mensaje: "Los datos ingresados no son válidos"
            });
        }

        res.status(500).json({
            mensaje: "Error al actualizar el usuario"
        });
    }
};


// ELIMINAR USUARIO
export const eliminarUsuario = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "El ID del usuario no es válido"
            });
        }

        if (req.usuario._id.toString() === id) {
            return res.status(400).json({
                mensaje: "No puedes eliminar tu propio usuario"
            });
        }


const tienePedidos = await Pedido.exists({
    usuario: id
});

if (tienePedidos) {
    return res.status(409).json({
        mensaje: "No se puede eliminar un usuario que tiene pedidos registrados"
    });
}


        const usuarioEliminado = await Usuario.findByIdAndDelete(id);

        if (!usuarioEliminado) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });
        }

        res.status(200).json({
            mensaje: "Usuario eliminado correctamente"
        });

    } catch (error) {
         console.error(error)
        res.status(500).json({
            mensaje: "Error al eliminar el usuario"
        });
    }
};


// OBTENER USUARIO AUTENTICADO
export const obtenerPerfil = async (req, res) => {
    try {

        const usuario = req.usuario;

        res.status(200).json({
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
         console.error(error)
        res.status(500).json({
            mensaje: "Error al obtener el perfil"
        });

    }
};




