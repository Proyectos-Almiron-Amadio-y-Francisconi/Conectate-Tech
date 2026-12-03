#Conectate Tech 
Trabajo Práctico – Aplicaciones Híbridas (React)

Conectate Tech es una plataforma de comercio electrónico simulada de hardware y periféricos. Está desarrollada con React, Node.js, Express y MongoDB. Permite consultar un catálogo de productos, gestionar un carrito, realizar pedidos simulados y administrar el catálogo desde un panel de administración.

#Integrantes
- Florencia Almiron
- Candela Francisconi Torres
- Franco Ezequiel Amadio

#Temática
Tienda online de componentes de PC: procesadores, placas de video, refrigeración, periféricos y otros productos de tecnología.

La aplicación utiliza una API REST propia para gestionar productos, usuarios y pedidos, almacenados en MongoDB Atlas. El carrito y la información de sesión se conservan en el navegador mediante localStorage.

El proyecto tiene fines educativos y no procesa pagos reales.

#Usuarios y roles

Visitante:	Consultar el catálogo, buscar y filtrar productos, visualizar detalles, registrarse e iniciar sesión.

Cliente (comun)	Gestionar su carrito, realizar pedidos, consultar su historial y cancelar sus propios pedidos pendientes.

Administrador (admin)	Agregar, editar y eliminar productos, consultar los pedidos de los clientes, filtrarlos y administrar su cancelación o eliminación según las validaciones del sistema. No puede realizar compras.

Los usuarios se registran con el rol comun por defecto. La autenticación se realiza mediante JWT y las contraseñas se almacenan como hashes generados con bcryptjs. Las rutas protegidas verifican la sesión y los permisos correspondientes.

#Usuarios de prueba (comun)
Email: flor@correo.com	Contraseña: 123123

Email: pedro@correo.com  Contraseña: 123123

#Usuario administrador
Email: admin@conectate.com Contraseña: admin123
	
Las cuentas se utilizan exclusivamente para las pruebas del proyecto educativo.
Funcionalidades principales
- Catálogo de productos con búsqueda, filtros por categoría y detalle individual.
- Diseño adaptable a dispositivos móviles y de escritorio.
- Registro, inicio y cierre de sesión, validación de sesiones y tratamiento de sesiones expiradas.
- Carrito individual por usuario, con cantidades, subtotales, total y control de stock.
- Generación de pedidos y actualización del stock en el servidor.
- Historial de pedidos del cliente y cancelación de pedidos pendientes con devolución de stock.
- Panel de administración con operaciones de alta, consulta, modificación y eliminación de productos (CRUD).
- Panel de administración de pedidos.
- Persistencia de productos, usuarios y pedidos en MongoDB Atlas.
- Página 404 para rutas inexistentes.

#Tecnologías
Frontend	Backend	Base de datos
React, React Router DOM, Context API, CSS, Vite	Node.js, Express, Mongoose, JWT, bcryptjs, dotenv, CORS	MongoDB Atlas
Estructura del proyecto
Conectate-Tech/
├── public/                 Recursos estáticos
├── src/                    Frontend
│   ├── api/                Comunicación con la API REST
│   ├── components/         Componentes reutilizables
│   ├── context/            Sesión, productos, carrito, filtros y pedidos
│   ├── data/               Catálogo inicial (hardware.json)
│   ├── pages/              Vistas de la aplicación
│   ├── utils/              Funciones auxiliares
│   ├── App.jsx             Rutas
│   └── main.jsx            Punto de entrada
├── backend/
│   ├── src/
│   │   ├── config/         Conexión con MongoDB
│   │   ├── controllers/    Lógica de productos, usuarios y pedidos
│   │   ├── middlewares/    Autenticación y autorización
│   │   ├── models/         Esquemas de Mongoose
│   │   ├── routes/         Rutas de la API REST
│   │   ├── scripts/        Carga inicial de productos
│   │   └── server.js       Servidor Express
│   └── package.json
├── package.json
└── README.md

#Instalación y ejecución local
1. Requisitos
- Node.js 24 (versión 24.16.0 utilizada durante las pruebas).
- npm y Git.
- Una base de datos MongoDB Atlas con usuario y acceso de red configurados.

2. Clonar el repositorio e instalar las dependencias
git clone https://github.com/Proyectos-Almiron-Amadio-y-Francisconi/Conectate-Tech.git
cd Conectate-Tech
npm install
cd backend
npm install
cd ..

3. Configurar las variables de entorno
Crear un archivo .env en la carpeta principal del proyecto:
VITE_API_URL=http://localhost:3000/api
Crear otro archivo .env dentro de la carpeta backend:
PORT=3000
MONGODB_URI=mongodb+srv://TU_USUARIO:TU_CONTRASENA@TU_CLUSTER.mongodb.net/conectate_tech
JWT_SECRET=TU_CLAVE_SECRETA
FRONTEND_URL=http://localhost:5173
Reemplazar los valores de ejemplo por las credenciales y la dirección reales de MongoDB Atlas, y utilizar una clave JWT segura. Autorizar la IP desde la cual se realizará la conexión en MongoDB Atlas.

Los archivos .env son privados y no deben subirse al repositorio.

4. Cargar el catálogo inicial
Desde la carpeta principal, ejecutar:
cd backend
npm run seed
Este comando incorpora los productos de src/data/hardware.json a MongoDB, evitando duplicados por nombre. No es necesario ejecutarlo si el catálogo ya está cargado.

5. Iniciar el backend
Desde la carpeta backend:
npm run dev
El servidor estará disponible en http://localhost:3000.

6. Iniciar el frontend
Abrir una segunda terminal en la carpeta principal del proyecto y ejecutar:
npm run dev
Ingresar a http://localhost:5173 o a la dirección indicada por Vite.

7. Configurar el administrador inicial
Registrar un usuario desde la aplicación. Luego, desde Data Explorer de MongoDB Atlas, localizar su documento en la colección usuarios de la base conectate_tech y cambiar el campo rol de comun a admin. Cerrar sesión y volver a ingresar.


#API REST
Método	Ruta	Descripción
GET	/api/health	Estado del servidor
GET	/api/productos	Listar productos
GET	/api/productos/:id	Consultar un producto
POST	/api/productos	Crear producto (administrador)
PUT	/api/productos/:id	Actualizar producto (administrador)
DELETE	/api/productos/:id	Eliminar producto (administrador)
POST	/api/usuarios/registro	Registrar usuario
POST	/api/usuarios/login	Iniciar sesión
GET	/api/usuarios/perfil	Consultar perfil autenticado
GET	/api/usuarios	Listar usuarios (administrador)
GET	/api/usuarios/:id	Consultar usuario (según permisos)
PUT	/api/usuarios/:id	Actualizar usuario (según permisos)
DELETE	/api/usuarios/:id	Eliminar usuario (administrador)
POST	/api/pedidos	Crear pedido (cliente autenticado)
GET	/api/pedidos	Consultar pedidos según el rol
GET	/api/pedidos/:id	Consultar un pedido autorizado
PUT	/api/pedidos/:id/cancelar	Cancelar un pedido autorizado
DELETE	/api/pedidos/:id	Eliminar pedido (administrador)
Las solicitudes protegidas utilizan el encabezado Authorization: Bearer <token>.

#Despliegue
La aplicación está publicada y utiliza MongoDB Atlas como base de datos en la nube.
Servicio	Plataforma	URL pública
Frontend	Vercel	Conectate Tech
Backend	Render	API REST
Base de datos	MongoDB Atlas	Acceso mediante el backend
El frontend realiza solicitudes HTTP mediante fetch a la API REST publicada en Render. El backend procesa las solicitudes y accede a MongoDB Atlas mediante Mongoose.

En Vercel se configuró VITE_API_URL con el valor https://conectate-tech-backend.onrender.com/api. 
En Render se configuró FRONTEND_URL con el valor https://conectate-tech-blue.vercel.app para permitir las solicitudes del frontend mediante CORS.

La aplicación puede utilizarse desde Internet sin ejecutar los servidores locales. Las credenciales de MongoDB y la clave JWT se mantienen en las variables de entorno privadas del backend.