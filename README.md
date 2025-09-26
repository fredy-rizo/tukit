🛍️ API TuKit - Marketplace de Diseños Deportivos

    TuKit es una plataforma backend desarrollada en Node.js y Express,
    con MongoDB como base de datos, que permite a los usuarios subir,
    explorar y descargar diseños de uniformes deportivos. Algunos diseños son gratuitos,
    mientras que otros son de pago. Solo el dueño puede subir nuevos diseños.

🚀 Características

    - Autenticación JWT (registro, login, recuperación de cuenta).
    - Gestión de usuarios (crear, actualizar, eliminar).
    - Gestión de productos (diseños: CRUD completo).
    - Carrito de compras (añadir, eliminar, listar).
    - Middleware de validación y subida de imágenes.
    - Paginación y utilidades para consultas optimizadas.
    - Integración con servicios externos (cloud storage, passport).

📂 Estructura del proyecto

    - Backend: Node.js + Express
    - Base de datos: MongoDB (Mongoose)

    ├── src/
    │   ├── controllers/                # Controladores (lógica de negocio)
    │   │   ├── controllerProduct.js
    │   │   ├── controllerShoppingCart.js
    │   │   └── controllerUser.js
    │   │
    │   ├── database/                   # Configuración y conexión a la base de datos
    │   │   └── mongoData.js
    │   │
    │   ├── middleware/                 # Middlewares personalizados
    │   │   └── image/
    │   │       └── user.png
    │   │
    │   ├── lib/                        # Librerías auxiliares
    │   │   ├── expressLimit.js
    │   │   ├── passport.js
    │   │   ├── recoveryPassword.js
    │   │   └── verifyAccount.js
    │   │
    │   ├── tools/                      # Herramientas de soporte
    │   │   ├── CloudStorage.js
    │   │   ├── Paginate.js
    │   │   ├── Process.js
    │   │   ├── Token.js
    │   │   └── tukit.*json             # Archivo de google cloud storage
    │   │
    │   │
    │   ├── models/                     # Modelos de la BD con Mongoose
    │   │   ├── BlockedIp.js
    │   │   ├── Product.js
    │   │   ├── ShoppingCart.js
    │   │   └── User.js
    │   │
    │   └── routes/                     # Definición de rutas
    │       ├── routesProduct.js
    │       ├── routesShoppingCart.js
    │       └── routesUser.js
    │
    ├── app.js                          # Configuración principal de Express
    ├── config.js                       # Importacion de datos de .env
    ├── index.js                        # Punto de entrada del servidor
    └── start.js                        # Inicializador del proyecto

⚙️ Instalación y ejecución

    1. Clonar repositorio
        - https://gitlab.com/rizofredy5/Ecommerce.git
        - cd Ecommerce

    2. Instalar dependencias
        - npm install

    3. Configurar variables de entorno fuera de carpeta src con nombre .env
        - PORT=PORT
        - SECRET=SECRET
        - MONGODB_URL=MONGODB_URL

        - #! Envio de mensajes por correo (crear app en google apps para sacar credenciales)
        - USER_EMAIL=USER_EMAIL (correo@ejemplo.com)
        - PASS_EMAIL=PASS_EMAIL (contraseña_de_app (no tu contraseña personal, generar desde Google Apps))

        - #! Credenciales de google cloud
        - NAMEGOOGLECLOUD=NAMEGOOGLECLOUD
        - CLIENT_ID=CLIENT_ID
        - CLIENT_SECRET=CLIENT_SECRET
        - CLIENT_URL=CLIENT_URL

    4. Ejecutar en modo desarrollo (Local)
        - npm run dev

📜 Scripts disponibles

    1. npm run dev → Instalar dependencias al clonar o descargar proyecto

    2. npm run dev → Ejecutar proyecto en modo desarrollo (local)
