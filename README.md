# Talleres Mecánicos M.O.

Web para un taller mecánico con catálogo de coches online, gestión de citas y panel de administración. Hecha con MERN (MongoDB, Express, React, Node.js).

Desarrollada como proyecto real para un cliente.

## Estructura del proyecto

### Backend (`backend/`)

backend/
├── server.js → punto de entrada del servidor
├── package.json
├── .env → credenciales (no subido al repo)
├── models/
│ ├── Car.js → modelo de coches en MongoDB
│ └── Admin.js → modelo del admin
├── routes/
│ ├── auth.js → login y verificación con JWT
│ ├── cars.js → CRUD del catálogo
│ ├── appointments.js → formulario de citas del taller
│ └── orders.js → pedidos bajo demanda
├── middleware/
│ └── authMiddleware.js → protección de rutas de admin
└── utils/
└── mailer.js → envío de correos de confirmación


### Frontend (`frontend/src/`)

src/
├── App.jsx → rutas de la app
├── index.css → estilos globales + tema oscuro/claro
├── components/
│ ├── Navbar.jsx
│ ├── Footer.jsx
│ ├── CarCard.jsx → tarjeta de coche, con lazy loading
│ └── PrivateRoute.jsx → protege las rutas de admin
├── pages/
│ ├── Home.jsx
│ ├── Taller.jsx → servicios + formulario de cita
│ ├── Exportacion.jsx → formulario de pedido bajo demanda
│ ├── Catalogo.jsx → catálogo con filtros
│ ├── CarDetailPage.jsx → detalle de coche + formulario de interés
│ ├── AdminLogin.jsx
│ └── AdminPanel.jsx → gestión del catálogo
├── context/
│ ├── ThemeContext.jsx
│ └── AuthContext.jsx
└── services/
├── api.js → llamadas al backend
└── auth.js → login y verificación de token


## Cómo levantarlo en local

Necesitas Node.js instalado y una base de datos en MongoDB (uso MongoDB Atlas).

**1. Variables de entorno**

Crea un archivo `.env` dentro de `backend/`:

PORT=5000
MONGODB_URI=mongodb+srv://usuario:contraseña@cluster.mongodb.net/talleres-mo
JWT_SECRET=algo_largo_y_aleatorio
JWT_EXPIRES_IN=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=mecanicosm.o.25@gmail.com
EMAIL_PASS=contraseña_de_aplicacion_gmail
EMAIL_TO=mecanicosm.o.25@gmail.com
FRONTEND_URL=http://localhost:5173


**2. Instalar y arrancar**

Backend:
```bash
cd backend
npm install
npm run dev
```

Frontend (en otra terminal):
```bash
cd frontend
npm install
npm run dev
```

Frontend y backend corren por separado en desarrollo — dos terminales, dos procesos. En producción el hosting se encarga de levantar el backend y tú solo accedes desde el navegador.

**3. Crear el primer admin**

Solo hace falta la primera vez. Con Postman o similar, una petición POST a:

POST http://localhost:5000/api/auth/setup
Body (JSON): { "username": "admin", "password": "tucontraseña", "email": "mecanicosm.o.25@gmail.com" }


Con eso ya puedes entrar en `http://localhost:5173/admin`.

## Qué tiene

- Modo oscuro/claro
- Lazy loading de imágenes en el catálogo
- Filtros en el catálogo (marca, precio, km, combustible...)
- Validación en tiempo real en el formulario de citas
- Email de confirmación automático al pedir cita
- Previsualización de fotos antes de subirlas desde el panel admin
- SEO dinámico por coche (meta tags distintas para cada ficha)
- Rate limiting para evitar spam (máx. 5 citas / 3 pedidos por IP y hora)
- Fotos del catálogo en Cloudinary (carpeta `cars`)
- Sección Chapa y Pintura (`/chapa-y-pintura`) con citas de valoración online

## Citas de Chapa y Pintura

- Formulario público: `/chapa-y-pintura/cita` (datos, daño, seguro, hasta 3 fotos, día y hora libres).
- Admin: pestaña **Citas** en el panel (agenda por día, detalle con fotos, estados, notas, horario, duración y días bloqueados).
- Backend: `routes/citas.js` (`/api/citas`), modelos `Cita` (colección `citas`) y `CitaConfig` (colección `citaconfigs`).
- Fotos de las citas en Cloudinary, carpeta `citas`.
- No se pueden reservar dos citas en el mismo hueco (índice único en MongoDB + comprobación de solapes).
- Antispam: límite por IP, campo trampa oculto y tiempo mínimo de rellenado.
- Emails de citas (`utils/citasMailer.js`): igual que el formulario del taller, con nodemailer y las mismas variables (`EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_TO`). Al pedir cita se envía un aviso al taller (`EMAIL_TO`) y una confirmación al cliente si dejó email. Si un correo falla, la cita se guarda igual y el error solo va al log.
- El aviso al cliente cuando el admin confirma o cancela una cita sigue apagado salvo que pongas `CITAS_EMAIL_ENABLED=true`.

## Pruebas en local

- En local (`npm run dev`) el frontend usa el backend local `http://localhost:5000/api`. En producción (build de Vercel) siempre usa el de Render.
- Usa una base de datos de pruebas en `MONGODB_URI`, nunca la real.
- `node backend/scripts/test-citas-logic.js` → prueba las fechas y huecos (no necesita servidor).
- `SMOKE_USER=... SMOKE_PASS=... node backend/scripts/smoke-test.js` → prueba completa contra el backend LOCAL (se niega a ejecutarse contra producción). Sube 2 fotos de prueba a Cloudinary e imprime sus nombres para borrarlas.
- Si `npm run dev` da `EPERM ... node_modules\.vite\deps` (bloqueo de OneDrive), borra la carpeta `frontend/node_modules/.vite` y vuelve a arrancar.
