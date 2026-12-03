
import mongoose from "mongoose";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const conectarDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Conexión correcta con MongoDB");
    } catch (error) {
        console.error("Error al conectarse con MongoDB:", error.message);
        process.exit(1);
    }
};

export default conectarDB;
