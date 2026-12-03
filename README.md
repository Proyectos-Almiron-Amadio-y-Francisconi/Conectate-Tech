# Conectate Tech

**Examen Final – Aplicaciones Híbridas** · Diseño y Programación Web

Conectate Tech es una tienda online simulada de hardware y periféricos. Permite ver el catálogo, buscar y filtrar productos, armar un carrito, hacer pedidos y administrar productos y pedidos desde un panel de administración.

El frontend en React consume una API REST hecha con Node.js y Express, que guarda los datos en MongoDB Atlas.

---

## Links

| Parte | Plataforma | URL pública |
|---|---|---|
| Frontend | Vercel | https://conectate-tech.vercel.app |
| Backend (API REST) | Render | https://conectate-tech-backend.onrender.com/api |
| Base de datos | MongoDB Atlas | Se accede a través del backend |

---

## Integrantes

- Florencia Almirón
- Franco Ezequiel Amadio
- Candela Francisconi Torres

---

## Capturas de pantalla

| Inicio | Catálogo |
|---|---|
| ![Inicio](docs/capturas/inicio.png) | ![Catálogo](docs/capturas/catalogo.png) |

| Detalle de producto | Carrito |
|---|---|
| ![Detalle](docs/capturas/detalle.png) | ![Carrito](docs/capturas/carrito.png) |

| Mis pedidos | Panel de administración |
|---|---|
| ![Pedidos](docs/capturas/pedidos.png) | ![Administración](docs/capturas/admin.png) |

| Inicio de sesión |
|---|
| ![Login](docs/capturas/login.png) |

---

## Usuarios para probar

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@conectate.com | admin123 |
| Cliente | francoeamadio@gmail.com | ISEC2026 |
| Cliente | flor@correo.com | 123123 |

También se puede crear una cuenta nueva desde la página **Registro**. Todas las cuentas nuevas se crean con el rol de cliente.

### Qué puede hacer cada rol

| Rol | Permisos |
|---|---|
| Visitante | Ver el catálogo, buscar, filtrar, ver el detalle, registrarse e iniciar sesión. |
| Cliente | Todo lo anterior, más usar el carrito, hacer pedidos, ver su historial y cancelar sus pedidos pendientes. |
| Administrador | Agregar, editar y eliminar productos, ver los pedidos de todos los clientes, cancelarlos y eliminar los cancelados. No puede comprar. |

---

## Funcionalidades

- Catálogo con búsqueda, filtros por categoría y detalle de cada producto.
- Diseño adaptable a celular y computadora.
- Registro, inicio y cierre de sesión, con manejo de sesiones vencidas.
- Carrito por usuario con cantidades, subtotales, total y control de stock.
- Pedidos que descuentan el stock en el servidor.
- Historial de pedidos y cancelación con devolución de stock.
- Panel de administración de productos (alta, edición y baja).
- Panel de administración de pedidos.
- Página 404 para rutas que no existen.

---

## Tecnologías

| Frontend | Backend | Base de datos |
|---|---|---|
| React, React Router DOM, Context API, CSS, Vite | Node.js, Express, Mongoose, JWT, bcryptjs, dotenv, CORS | MongoDB Atlas |

---

## Arquitectura

```
Usuario ──► Frontend (React en Vercel)
                │  fetch con JSON (y token JWT en las rutas protegidas)
                ▼
            Backend (API REST con Express en Render)
                │  Mongoose
                ▼
            Base de datos (MongoDB Atlas)
```

1. El frontend hace las solicitudes HTTP con `fetch` desde `src/api/api.js`.
2. El backend recibe la solicitud en una **ruta**, el **middleware** revisa el token y el rol, y el **controlador** valida los datos.
3. El controlador usa los **modelos** de Mongoose para leer o guardar en MongoDB.
4. La respuesta vuelve en JSON y el frontend actualiza la pantalla.

### Estructura de carpetas

```
Conectate-Tech/
├── public/                 Imágenes y recursos estáticos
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
```

---

## Instalación y ejecución local

### 1. Requisitos

- Node.js 24 o superior
- npm y Git
- Una base de datos en MongoDB Atlas (solo si se quiere correr el backend en local)

### 2. Clonar el repositorio e instalar dependencias

```bash
git clone https://github.com/Proyectos-Almiron-Amadio-y-Francisconi/Conectate-Tech.git
cd Conectate-Tech
npm install
cd backend
npm install
cd ..
```

### 3. Variables de entorno

Archivo `.env` en la carpeta principal (frontend):

```env
VITE_API_URL=http://localhost:3000/api
```

Para correr solo el frontend usando la API publicada (sin levantar el backend):

```env
VITE_API_URL=https://conectate-tech-backend.onrender.com/api
```

Archivo `.env` dentro de `backend/`:

```env
PORT=3000
MONGODB_URI=mongodb+srv://USUARIO:CONTRASENA@CLUSTER.mongodb.net/conectate_tech
JWT_SECRET=una_clave_secreta
FRONTEND_URL=http://localhost:5173
```

### 4. Cargar el catálogo inicial (una sola vez)

```bash
cd backend
npm run seed
```

Carga en MongoDB los productos de `src/data/hardware.json` sin duplicarlos.

### 5. Iniciar el backend

```bash
cd backend
npm run dev
```

Queda funcionando en `http://localhost:3000`.

### 6. Iniciar el frontend

En otra terminal, desde la carpeta principal:

```bash
npm run dev
```

Se abre en `http://localhost:5173`.

### 7. Crear un administrador

Registrar un usuario desde la web. Después, en MongoDB Atlas, abrir la colección `usuarios`, cambiar su `rol` de `comun` a `admin` y volver a iniciar sesión.

---

## Endpoints de la API

Las rutas protegidas necesitan el encabezado `Authorization: Bearer <token>`.

### Productos

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/productos` | Listar productos | Público |
| GET | `/api/productos/:id` | Ver un producto | Público |
| POST | `/api/productos` | Crear producto | Administrador |
| PUT | `/api/productos/:id` | Editar producto | Administrador |
| DELETE | `/api/productos/:id` | Eliminar producto | Administrador |

### Usuarios

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/usuarios/registro` | Registrarse | Público |
| POST | `/api/usuarios/login` | Iniciar sesión | Público |
| GET | `/api/usuarios/perfil` | Ver el perfil propio | Con sesión |
| GET | `/api/usuarios` | Listar usuarios | Administrador |
| GET | `/api/usuarios/:id` | Ver un usuario | El mismo usuario o administrador |
| PUT | `/api/usuarios/:id` | Editar un usuario | El mismo usuario o administrador |
| DELETE | `/api/usuarios/:id` | Eliminar un usuario | Administrador |

### Pedidos

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/pedidos` | Crear pedido | Cliente |
| GET | `/api/pedidos` | Listar pedidos (el cliente ve los suyos, el admin ve todos) | Con sesión |
| GET | `/api/pedidos/:id` | Ver un pedido | Dueño o administrador |
| PUT | `/api/pedidos/:id/cancelar` | Cancelar pedido y devolver stock | Dueño o administrador |
| DELETE | `/api/pedidos/:id` | Eliminar pedido cancelado | Administrador |

### Otros

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servidor |

---

## Despliegue

- **Frontend en Vercel:** la variable `VITE_API_URL` apunta a la API de Render. El archivo `vercel.json` redirige todas las rutas a `index.html` para que funcione la navegación de React Router.
- **Backend en Render:** usa las variables `MONGODB_URI`, `JWT_SECRET` y `FRONTEND_URL`. CORS acepta las solicitudes de la web publicada (`https://conectate-tech.vercel.app`), la definida en `FRONTEND_URL` y el entorno local (`http://localhost:5173`).
- **Base de datos en MongoDB Atlas:** con acceso de red habilitado para el servidor de Render.