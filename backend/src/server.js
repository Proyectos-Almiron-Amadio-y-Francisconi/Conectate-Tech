
import "dotenv/config";
import express from "express";
import cors from "cors";
import conectarDB from "./config/db.js";
import productoRoutes from "./routes/producto.routes.js";
import usuarioRoutes from "./routes/usuario.routes.js";
import pedidoRoutes from "./routes/pedido.routes.js";


const app = express();

// Orígenes que pueden hacerle pedidos a la API:
// el definido en FRONTEND_URL, la web publicada y el entorno local
const origenesPermitidos = [
    process.env.FRONTEND_URL,
    "https://conectate-tech.vercel.app",
    "http://localhost:5173"
].filter(Boolean);

app.use(cors({
    origin: origenesPermitidos
}));
app.use(express.json());

app.use("/api/productos", productoRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/pedidos", pedidoRoutes);

// Ruta de prueba
app.get("/", (req, res) => {
    res.json({
        mensaje: "API de Conectate-Tech funcionando correctamente"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        estado: "OK",
        mensaje: "Servidor conectado y funcionando"
    });
});

// Puerto del servidor
const PORT = process.env.PORT || 3000;

// Iniciar servidor después de conectar MongoDB
const iniciarServidor = async () => {
    try {
        await conectarDB();

        app.listen(PORT, () => {
            console.log(`Servidor funcionando en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Error al iniciar el servidor:", error);
        process.exit(1);
    }
};

iniciarServidor();
