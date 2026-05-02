# 🛠️ Guía de Desarrollo

## Configuración del Ambiente

### Requisitos
- Node.js 18+ (v24.13.1 instalado)
- npm 11.8+
- Windows 10+ (para Electron)
- Git (opcional, ya configurado manualmente)

### Setup Inicial

```bash
# Desde raíz del proyecto
cd backend && npm install
cd ../frontend-web && npm install
```

---

## Desarrollo Local

### Backend (Express + SQLite)

**Iniciar servidor:**
```bash
cd backend
npm run dev
```

Servidor disponible en `http://localhost:3001`

**Estructura:**
```
backend/src/
├── server.js           # Inicialización Express
├── database.js         # SQLite + esquema
├── middleware/         # Auth, validadores
├── routes/            # Endpoints
└── controllers/       # Lógica de negocio
```

**Crear endpoint nuevo:**
1. Crear `controllers/nuevo.controller.js` con la lógica
2. Crear `routes/nuevo.routes.js` con las rutas
3. Importar en `server.js` y registrar con `app.use('/api/nuevo', nuevosRoutes)`

**Testing en Postman:**
1. POST `/api/auth/register` → obtener token
2. Usar token en header: `Authorization: Bearer {token}`
3. Probar endpoints protegidos

---

### Frontend (React + Vite)

**Iniciar app:**
```bash
cd frontend-web
npm run dev
```

App disponible en `http://localhost:5173`

**Estructura:**
```
frontend-web/src/
├── main.jsx           # Entry point React
├── App.jsx            # Routing principal
├── pages/            # Páginas (1 por ruta)
├── components/       # Componentes reutilizables
├── redux/            # State management
│   └── slices/      # Redux slices (auth, clientes, etc.)
├── services/         # API calls (apiClient)
└── styles/          # CSS Tailwind
```

**Crear página nueva:**
1. Crear archivo en `pages/NombrePagina.jsx`
2. Importar en `App.jsx` en Routes
3. Agregar ruta en Sidebar.jsx si es principal

**Crear componente:**
1. Crear archivo en `components/NombreComponente.jsx`
2. Importar en página o componente padre
3. Passar props según necesidad

**Agregar a Redux:**
1. Crear/editar slice en `redux/slices/nombre.slice.js`
2. Agregar en `redux/store.js`
3. Usar en componente con `useSelector` y `useDispatch`

**Hacer llamada API:**
```javascript
import { clientesAPI } from '../services/api';

// En componente:
const [loading, setLoading] = useState(false);

const fetchClientes = async () => {
  setLoading(true);
  try {
    const response = await clientesAPI.getAll();
    // Procesar response.data.clientes
  } catch (error) {
    // Manejar error.response?.data?.error
  } finally {
    setLoading(false);
  }
};
```

---

## Flujo de Autenticación

1. **Login:**
   - Usuario ingresa credenciales
   - POST `/api/auth/login` → retorna {token, user}
   - Token se guarda en localStorage
   - Redux state se actualiza
   - Redirect a /dashboard

2. **Verificación de Sesión:**
   - Al recargar, `useEffect` en App.jsx llama `dispatch(restoreSession())`
   - Lee token de localStorage
   - Si existe, restaura sesión automáticamente

3. **Llamadas API:**
   - Interceptor en `api.js` agrega `Authorization: Bearer {token}` automáticamente
   - Si error 401 → elimina token y redirige a /login

---

## Colores & Estilos

**Tailwind Classes personalizadas** en `styles/index.css`:
- `.btn-primary`, `.btn-secondary`, `.btn-danger`
- `.input-field`
- `.card`, `.card-sm`
- `.badge-success`, `.badge-danger`, `.badge-warning`

**Colores predefinidos** en `tailwind.config.js`:
```javascript
colors: {
  primary: '#3B82F6',      // Azul
  secondary: '#10B981',    // Verde
  danger: '#EF4444',       // Rojo
  dark: {
    900: '#0F172A',  // Fondo
    800: '#1E293B',  // Surface
  }
}
```

---

## Base de Datos

**Inicialización automática:**
- Al iniciar backend, `database.js` crea `backend/data/ventas.db`
- Crea esquema completo si no existe
- Crea índices para optimización

**Ver datos:**
```bash
# Instalar SQLite CLI
sqlite3 backend/data/ventas.db

# En sqlite>
.tables                    # Ver tablas
SELECT * FROM usuarios;   # Ver usuarios
.schema clientes          # Ver estructura tabla
.quit                     # Salir
```

**Limpiar BD:**
```bash
rm backend/data/ventas.db
# Próxima ejecución de backend la recrea vacía
```

---

## Debugging

### Backend
- `console.log()` aparece en terminal
- Nodemon reinicia automáticamente con cambios

### Frontend
- F12 → DevTools (igual que Chrome)
- Redux DevTools extension (opcional)
- Network tab → ver requests API
- Console → errores de JavaScript

---

## Testing Manual

### 1. Crear Usuario
- Ir a Login
- Click "Crear una cuenta"
- Llenar usuario/contraseña/email
- Crear cuenta

### 2. Verificar JWT
- DevTools → Application → localStorage
- Ver token guardado

### 3. Crear Cliente
- Dashboard → "Nuevo Cliente"
- Llenar datos
- Guardar
- Debe aparecer en /clientes

### 4. Verificar BD
```bash
sqlite3 backend/data/ventas.db
SELECT * FROM clientes WHERE usuario_id = 1;
```

---

## Commits & Versionado

**Formato de commits:**
```
feat: agregar nueva página de reportes
fix: corregir validación de email en login
style: actualizar colores tema oscuro
refactor: simplificar lógica de descuentos
docs: mejorar README
```

---

## Performance

**Frontend:**
- React DevTools → Profiler → ver renders
- Lighthouse (F12 → Lighthouse)
- Network tab → ver tamaño bundles

**Backend:**
- Indices de BD en `database.js` (ya incluidos)
- Pagination en tablas grandes
- Caching si es necesario (futuro)

---

## Troubleshooting

**Error: "Cannot find module 'express'"**
- Correr `npm install` en backend/

**Error: "Port 3001 already in use"**
- Otra app está usando ese puerto
- Cambiar `PORT` en `.env`

**Frontend no conecta a Backend**
- Verificar que backend esté corriendo en :3001
- Verificar CORS en `.env` backend
- DevTools → Network → ver error exacto

**Token expirado**
- Logout automático si JWT expira (30 días por defecto)
- Usuario debe login nuevamente

---

## Próximo Paso

Ver **frontend-web/src/pages/Dashboard.jsx** para entender estructura y empezar a implementar lógica real en otras páginas.
