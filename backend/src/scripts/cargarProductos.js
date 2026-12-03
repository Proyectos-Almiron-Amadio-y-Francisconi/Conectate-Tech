
import "dotenv/config";
import mongoose from "mongoose";
import fs from "node:fs";

import conectarDB from "../config/db.js";
import Producto from "../models/producto.model.js";

const cargarProductos = async () => {
    try {
        await conectarDB();

        // Leer el archivo JSON del frontend
        const archivo = fs.readFileSync(
            new URL("../../../src/data/hardware.json", import.meta.url),
            "utf-8"
        );

        const productos = JSON.parse(archivo);

        let agregados = 0;
        let existentes = 0;

        for (const producto of productos) {

            const productoExistente = await Producto.findOne({
                nombre: producto.nombre
            });

            if (productoExistente) {
                existentes++;
                continue;
            }

            await Producto.create({
                nombre: producto.nombre,
                categoria: producto.categoria,
                precio: producto.precio,
                descripcion: producto.descripcion,
                imagen: producto.imagen,
                stock: producto.stock
            });

            agregados++;
        }

        console.log("Carga finalizada correctamente");
        console.log("Productos agregados:", agregados);
        console.log("Productos existentes:", existentes);

    } catch (error) {
        console.error("Error al cargar productos:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

cargarProductos();
