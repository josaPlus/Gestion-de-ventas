# ⚠️ ACTUALIZACIÓN IMPORTANTE - Corrección de Tipos de Producto

## Lo que cambió

Se corrigió un error conceptual: la aplicación ahora maneja **HILO** (piñas de hilo), no piñas de fruta.

### Cambios realizados:

#### 1. **Tipos de Producto** (Backend + Frontend)
**Antes (Incorrecto):**
- chicas, libra, del_0, jareta_kg, segunda, mini

**Ahora (Correcto):**
- Número 20 (`numero_20`)
- Número 30 (`numero_30`)
- Número 40 (`numero_40`)
- Número 60 (`numero_60`)
- Número 100 (`numero_100`)
- Pabilo (`pabilo`)
- Especial (`especial`)

#### 2. **Base de Datos**
- Campo `tipo_piña` → `tipo_hilo` (en tablas `detalles_nota` y `configuracion_descuentos`)
- Schema automáticamente actualizado en `backend/src/database.js`

#### 3. **Código**
- Validator: `validateTipoPiña()` → `validateTipoHilo()`
- Reportes: actualizados a usar `tipo_hilo`

#### 4. **UI**
- Logo: 🍍 → 🧵
- Títulos: "Gestión de ventas de piñas" → "Gestión de ventas de hilo"
- Nuevo archivo: `frontend-web/src/utils/constants.js` con tipos y utilidades

---

## ¿QUÉ HACER AHORA?

### Opción 1: Limpiar BD (Recomendado)
```bash
# 1. Detener backend si está corriendo
# 2. Eliminar BD anterior
rm backend/data/ventas.db

# 3. Reiniciar backend
cd backend
npm run dev
# La BD se crea automáticamente con el nuevo esquema
```

### Opción 2: Continuar sin limpiar
La BD antigua sigue funcionando pero los campos viejos no se usan.

---

## Cambios en Componentes

Si creaste páginas personalizadas, actualiza referencias:

**Antes:**
```jsx
<option value="chicas">Piñas Chicas</option>
```

**Ahora:**
```jsx
import { TIPOS_HILO } from '../utils/constants';

{TIPOS_HILO.map(tipo => (
  <option key={tipo.id} value={tipo.id}>{tipo.label}</option>
))}
```

---

## API - Sin cambios

Los endpoints siguen igual, solo cambió el schema interno:
- POST `/api/ventas` → envía `tipo_hilo` en lugar de `tipo_piña`

---

## Todo lo demás sigue igual ✅

- Backend operativo
- Frontend navegable
- Redux store funcional
- Login/Autenticación OK

---

**Versión**: 1.0.0  
**Actualizado**: Abril 30, 2026
