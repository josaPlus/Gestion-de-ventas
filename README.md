# 🧵 Aplicación de Gestión de Ventas de Hilo

Una aplicación profesional multiplataforma para gestión de ventas de piñas de hilo, notas de remisión y cobros. Funciona completamente offline con SQLite y sincronización entre dispositivos.

## 📋 Estado del Proyecto

### ✅ COMPLETADO (Fase 1-2)
- **Backend (Express + SQLite)**: 100% operativo
  - ✅ Autenticación JWT
  - ✅ CRUD de clientes
  - ✅ Gestión de ventas de hilo (notas de remisión)
  - ✅ Registro de pagos
  - ✅ Reportes y análisis
  - ✅ Validaciones
  - ✅ Middleware de protección

- **Frontend (React)**: Estructura base 100% lista
  - ✅ Componentes reutilizables (Button, Input, Modal, Card, Badge)
  - ✅ Redux store con slices para auth, clientes, ventas, pagos, ui
  - ✅ Servicio API Axios con interceptores JWT
  - ✅ Página de Login con registro/inicio sesión
  - ✅ Layout con Header y Sidebar
  - ✅ Routing protegido
  - ✅ Toast notifications
  - ✅ 6 páginas principales (stub) listas para implementar

### 🔄 EN PROGRESO (Fase 3)
- **Frontend Pages**: Páginas disponibles pero sin lógica completa
  - Dashboard (parcialmente con mock data)
  - Clientes (CRUD stub)
  - Nuevas Ventas (formulario stub)
  - Historial Ventas (tabla stub)
  - Gestión Pagos (stub)
  - Reportes (stub)

### ⏳ PENDIENTE (Fase 4-5)
- Integración completa Backend-Frontend
- Electron para packaging Windows .exe
- Mobile (React Native)
- Testing
- Documentación de usuario

---

## 🚀 CÓMO EJECUTAR

### Opción 1: Desarrollo (2 terminales)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Servidor en http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd frontend-web
npm run dev
# App en http://localhost:5173
```

### Opción 2: Ejecutar en paralelo (1 terminal)

```bash
# Desde raíz del proyecto
npm run dev:all  # (necesita script en package.json root)
```

---

## 📁 Estructura del Proyecto

```
ventas-app/
├── backend/                    # Express + SQLite
│   ├── src/
│   │   ├── server.js          # Entry point
│   │   ├── database.js        # SQLite + esquema
│   │   ├── middleware/        # Auth, validators
│   │   ├── routes/            # Endpoints API
│   │   └── controllers/       # Lógica negocio
│   ├── data/                  # BD SQLite (genera automático)
│   ├── backups/               # Backups de BD (genera automático)
│   ├── package.json
│   └── .env
│
├── frontend-web/              # React + Electron
│   ├── src/
│   │   ├── main.jsx          # Entry React
│   │   ├── App.jsx           # Routing
│   │   ├── redux/            # Store Redux
│   │   ├── components/       # Componentes reutilizables
│   │   ├── pages/            # Páginas principales
│   │   ├── services/         # API Axios
│   │   └── styles/           # CSS Tailwind
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── electron/             # (WIP) Electron main process
│
├── frontend-mobile/          # React Native (futuro)
├── shared/                   # Código compartido
├── docs/
├── .gitignore
└── README.md
```

---

## 🔐 Credenciales de Demo

El login acepta cualquier usuario/contraseña nueva para crear una cuenta:

```
Usuario: cualquiera (mín 3 caracteres)
Contraseña: cualquiera (mín 6 caracteres)
```

O crea un usuario en la primera ejecución.

---

## 🗄️ Base de Datos

SQLite se crea automáticamente en `backend/data/ventas.db` con el esquema completo:

- usuarios
- clientes
- notas_remision (ventas)
- detalles_nota
- pagos
- configuracion_descuentos
- historial_sincronizacion

Backups automáticos en `backend/backups/` (implementar en Electron).

---

## 📡 API Endpoints

### Auth
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario
- `GET /api/auth/verify` - Verificar token

### Clientes
- `GET /api/clientes` - Listar clientes
- `GET /api/clientes/:id` - Obtener cliente
- `POST /api/clientes` - Crear cliente
- `PUT /api/clientes/:id` - Actualizar cliente
- `DELETE /api/clientes/:id` - Eliminar cliente

### Ventas
- `GET /api/ventas/proximo-numero` - Siguiente número de nota
- `GET /api/ventas` - Listar ventas (con filtros)
- `GET /api/ventas/:id` - Obtener venta
- `POST /api/ventas` - Crear venta
- `PUT /api/ventas/:id` - Actualizar venta
- `DELETE /api/ventas/:id` - Eliminar venta

### Pagos
- `GET /api/pagos` - Listar pagos
- `GET /api/pagos/saldo/pendiente` - Saldos por cobrar
- `POST /api/pagos` - Registrar pago

### Reportes
- `GET /api/reportes/cliente/:id` - Reporte por cliente
- `GET /api/reportes/periodo?desde=&hasta=` - Reporte por período
- `GET /api/reportes/productos` - Productos más vendidos
- `GET /api/reportes/tendencia?periodo=30` - Tendencia (7/30/90 días)

---

## 🎨 Diseño & Colores

**Tema**: Oscuro minimalista
- Primario: Azul (#3B82F6)
- Secundario: Verde (#10B981)
- Peligro: Rojo (#EF4444)
- Fondo: Gris muy oscuro (#0F172A)
- Superficie: Gris oscuro (#1E293B)

---

## 🔧 Configuración

### Backend (.env)
```
PORT=3001
NODE_ENV=development
JWT_SECRET=your_secret_key
JWT_EXPIRATION=30d
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:3001/api
```

---

## 📦 Dependencias Principales

### Backend
- express 4.18
- sqlite3 5.1
- jsonwebtoken 9.0
- bcryptjs 2.4
- cors 2.8

### Frontend
- react 18.2
- react-router-dom 6.16
- redux-toolkit 1.9
- axios 1.6
- recharts 2.10
- tailwindcss 3.3
- lucide-react 0.294

---

## 🎯 Próximos Pasos

1. **Implementar páginas** con lógica completa:
   - Dashboard (cargar métricas reales)
   - Clientes (integrar API)
   - Nuevas Ventas (wizard 3 pasos)
   - Historial (tabla con filtros)
   - Pagos (cobros pendientes)
   - Reportes (gráficos interactivos)

2. **Testing**:
   - Tests unitarios backend
   - Tests componentes frontend
   - E2E testing

3. **Electron**:
   - Configurar main.js
   - Auto-start servidor
   - Empaquetado .exe Windows
   - Backups automáticos

4. **Mobile** (futuro):
   - React Native + Expo
   - AsyncStorage offline
   - Sincronización wifi

---

## 🚨 IMPORTANTE

- **Cambiar JWT_SECRET** en producción
- **Configurar CORS_ORIGIN** según deployment
- **Habilitar HTTPS** si es exposed
- **Backups regulares** de BD
- **Testear offline** en mobile

---

## 📞 Soporte

Para reportar bugs o sugerencias, contactar a josafat061@gmail.com

---

**Última actualización**: Abril 30, 2026  
**Versión**: 1.0.0 (MVP)
