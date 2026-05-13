# 🧵 Gestor de Ventas de Hilos - Aplicación Profesional

Una **aplicación de gestión de ventas** especializada para negocios de venta de hilos (piñas). Diseñada para simplificar la administración de clientes, registrar ventas, generar documentos de remisión, controlar pagos y obtener reportes detallados de tu negocio.

## 💡 ¿Para qué sirve?

Esta aplicación te ayuda a:

- **📊 Gestionar Clientes**: Registra información completa de cada cliente (nombre, teléfono, domicilio, descuentos personalizados)
- **💳 Registrar Ventas**: Crea notas de venta con múltiples productos, cantidades, precios y descuentos automáticos
- **📄 Generar Documentos**: Crea notas de remisión en PDF profesionales para acompañar entregas
- **💰 Controlar Pagos**: Registra pagos recibidos, mantén saldos pendientes y genera cobros fácilmente
- **📈 Analizar Negocio**: Obtén reportes detallados de ventas, clientes, productos más vendidos y tendencias
- **📥 Exportar Datos**: Descarga tus registros a Excel con un solo clic
- **💾 Trabajar Offline**: Funciona sin internet, todos tus datos se guardan localmente en tu dispositivo
- **🔒 Acceso Seguro**: Solo tú puedes acceder a tus datos con contraseña

## ✨ Características Principales

### 1. **Dashboard Inteligente**
   - Resumen diario de ventas
   - Clientes activos
   - Dinero por cobrar
   - Top clientes
   - Gráficos de tendencias

### 2. **Gestión de Clientes**
   - Crear, editar, eliminar clientes
   - Registrar descuentos personalizados
   - Ver historial de compras por cliente
   - Consultar saldo pendiente de cada cliente

### 3. **Sistema de Ventas**
   - Crear notas de venta con múltiples líneas de productos
   - Seleccionar tipo de hilo, cantidad y precio
   - Aplicar descuentos automáticos (por cliente o por volumen)
   - Marcar como pagado/pendiente
   - Especificar método de pago (depósito o efectivo)

### 4. **Notas de Remisión**
   - Generar automáticamente notas profesionales en PDF
   - Crear plantillas personalizadas
   - Descargar para imprimir o enviar

### 5. **Gestión de Pagos**
   - Registrar pagos recibidos
   - Ver detalles de notas pendientes
   - Generar reportes de cobranza
   - Calcular automáticamente montos pendientes

### 6. **Reportes y Análisis**
   - **Por Cliente**: Compras totales, promedio, últimas compras
   - **Por Período**: Ventas diarias, semanales, mensuales
   - **Productos**: Cuáles se venden más, ganancias por producto
   - **Tendencias**: Análisis de últimos 7, 30 o 90 días
   - Exportar a Excel para análisis avanzado

### 7. **Exportación de Datos**
   - Descarga completo de registro de ventas (Excel)
   - Exporta clientes, pagos y reportes
   - Realiza backups de seguridad
   - Archivos formateados profesionalmente

## 🎯 Casos de Uso

### Caso 1: Vendedor de Hilos
*"Necesito registrar mis ventas del día rápidamente y saber cuánto me deben mis clientes"*
- Inicia sesión en Dashboard
- Click en "Nueva Venta" → Selecciona cliente → Agrega productos → Marca como pagado/pendiente
- En Pagos ves automáticamente quién te debe
- Descarga un Excel con tus ventas del mes

### Caso 2: Dueño del Negocio
*"Quiero saber qué cliente me compra más, qué productos son los más vendidos y cómo va mi negocio"*
- Abre Reportes para ver análisis detallados
- Compara ventas entre períodos
- Identifica clientes más rentables
- Exporta datos para análisis contable

### Caso 3: Cobranza
*"Necesito saber quién debe dinero y cuánto"*
- Abre Pagos → Ve lista de clientes con saldo pendiente
- Registra pagos a medida que entran
- Consulta historial de cada cliente
- Genera reportes de cobranza

---

## 🚀 CÓMO USAR LA APLICACIÓN

### Primer Inicio - Crear tu Cuenta

1. **Abre la aplicación** → Se abre la pantalla de Login
2. **Ingresa usuario y contraseña** (puede ser cualquier nombre y clave que desees)
3. **Click en "Registrarse"** → Tu cuenta se crea automáticamente
4. **¡Listo!** → Accedes al Dashboard

### Flujo Principal de Uso

**1. Agregando un Cliente Nuevo**
   - Dashboard → Click en "Clientes"
   - Click en "Nuevo Cliente"
   - Ingresa: nombre, teléfono, domicilio
   - Opcional: Asigna descuento personalizado
   - Guarda

**2. Registrando una Venta**
   - Dashboard → Click en "Nuevas Ventas"
   - Selecciona el cliente
   - Agrega productos: Tipo de hilo, cantidad, precio
   - Sistema calcula subtotal y descuentos automáticamente
   - Marca como: Pagado / No Pagado
   - Especifica método de pago: Depósito / Efectivo
   - Guarda → Se genera automáticamente número de nota

**3. Generando Nota de Remisión**
   - Ve a "Historial de Ventas"
   - Click en icono de documento (al lado de cada venta)
   - Se genera PDF profesional listo para imprimir
   - Descarga o abre en pantalla

**4. Registrando Pagos**
   - Ve a "Pagos"
   - Ves automáticamente qué clientes tienen saldo pendiente
   - Click en "Registrar Pago"
   - Ingresa monto, método, referencia
   - El saldo se actualiza automáticamente

**5. Analizando tu Negocio**
   - Ve a "Reportes"
   - Selecciona tipo: Por Cliente / Por Período / Productos / Tendencias
   - Obtén gráficos y análisis detallados
   - Descarga a Excel para análisis avanzado

**6. Descargando tus Datos**
   - Ve a "Exportar Registro"
   - Selecciona rango de fechas
   - Click en "Descargar Excel"
   - Recibes archivo profesional con todos tus registros

---

## ⚙️ Instalación Técnica (Desarrolladores)

### Opción 1: Desarrollo (2 terminales)

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run dev
# Servidor en http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd frontend-web
npm install
npm run dev
# App en http://localhost:5173
```

### Opción 2: Versión Final (Electron - Próximamente)
Se empaquetará como ejecutable .exe de Windows para ejecutar sin terminal.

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

## 🔐 Seguridad y Privacidad

- ✅ **Datos Locales**: Tu información se almacena **completamente en tu dispositivo**, no en la nube
- ✅ **Autenticación**: Solo tú accedes con tu usuario y contraseña
- ✅ **Encriptación**: Las contraseñas se almacenan encriptadas
- ✅ **Backups**: Puedes hacer copias de seguridad en Excel cuando lo necesites
- ✅ **Sin conexión**: Funciona sin internet, perfectamente offline

## 💾 Copia de Seguridad

Es importante hacer backups regulares:

1. Ve a "Exportar Registro"
2. Selecciona todas tus ventas
3. Descarga el Excel
4. Guarda en carpeta segura o nube (Google Drive, Dropbox, etc.)

## 📚 Atajos Rápidos

| Acción | Ubicación |
|--------|-----------|
| Ver resumen del negocio | Dashboard |
| Agregar cliente | Clientes → Nuevo Cliente |
| Crear venta | Nuevas Ventas o Dashboard |
| Ver clientes con deuda | Pagos |
| Analizar ventas | Reportes |
| Descargar datos | Exportar Registro |
| Generar nota PDF | Historial de Ventas → Icono documento |

## 🎨 Paleta de Colores y Diseño

- **Tema Oscuro**: Ideal para trabajar por horas sin fatiga visual
- **Interfaz Clara**: Botones grandes y fáciles de encontrar
- **Responsive**: Se adapta a cualquier tamaño de pantalla
- **Acciones Rápidas**: Los iconos te indican exactamente qué puedes hacer

## 🚀 Futuras Mejoras Planeadas

- 📱 Versión móvil (iOS y Android)
- 🗓️ Recordatorios de cobranza
- 📧 Envío automático de notas por email/WhatsApp
- 📊 Dashboard más detallado con más gráficos
- 🔔 Notificaciones de eventos importantes
- 🤝 Sincronización entre dispositivos

## 🆘 Solución de Problemas

**"No veo mis datos después de cerrar sesión"**
- Los datos se guardan automáticamente en SQLite. Al iniciar sesión nuevamente con el mismo usuario, los datos aparecen.

**"Descargué un Excel vacío"**
- Asegúrate de tener ventas registradas en el rango de fechas seleccionado.
- Verifica en la vista previa que aparezcan los registros antes de descargar.

**"Olvidé mi contraseña"**
- Puedes crear una nueva cuenta con otro usuario. Cada usuario tiene sus propios datos.
- Tus datos antiguos seguirán en la base de datos del usuario anterior.

**"La aplicación va lenta"**
- Si tienes miles de registros, toma más tiempo cargar. Es normal.
- Considera hacer un backup y limpiar datos muy antiguos (en futuras versiones).

---

## 📞 Contacto y Soporte

- **Email**: josafat061@gmail.com
- **Reportar bug**: Describe qué pasó y cómo reproducirlo
- **Sugerencias**: Comparte ideas de nuevas características

---

## 📄 Información Técnica

**Versión**: 1.0.0  
**Última actualización**: Mayo 13, 2026  
**Tecnologías**: React 18 + Express + SQLite + Tailwind CSS  
**Licencia**: Privado  

---

**Gracias por usar Gestor de Ventas de Hilos. ¡Que te sea útil en tu negocio! 🧵**
