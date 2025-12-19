# Dashboard de Ventas

Aplicación full-stack para visualización de ventas y KPIs con autenticación JWT.

## Tecnologías Utilizadas

### Backend
- **Express.js**
- **Prisma ORM**
- **PostgreSQL**
- **JSON Web Tokens (JWT)**
- **Swagger/OpenAPI**
- **Zod**
- **Jest**

### Frontend
- **React 18** 
- **TypeScript** 
- **Vite**
- **TanStack Query**
- **Recharts**
- **Tailwind CSS**
- **Axios**
- **React Router**

## Decisiones Técnicas

### 1. Tabla DailySnapshot como Datamart

La tabla `DailySnapshot` implementa el patrón **Datamart** para optimizar consultas de KPIs:

```
┌─────────────────────────────────────────────────────────────┐
│                     Patrón Datamart                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   Sales Table (Transaccional)     DailySnapshot (Datamart)  │
│   ┌─────────────────────┐         ┌──────────────────────┐  │
│   │ id, amount, date,   │ ──────▶ │ date, totalSales,    │  │
│   │ description         │  Seed   │ transactionCount,    │  │
│   │ (N registros/día)   │         │ averageAmount        │  │
│   └─────────────────────┘         │ (1 registro/día)     │  │
│                                   └──────────────────────┘  │
│                                                             │
│   Ventajas:                                                 │
│   ✓ O(días) en lugar de O(transacciones) para KPIs         │
│   ✓ Datos pre-agregados, sin cálculos en runtime           │
│   ✓ Ideal para dashboards de alto tráfico                  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**¿Por qué?**
- El endpoint `/sales/summary` consulta la tabla `DailySnapshot` en lugar de agregar miles de registros de la tabla `Sales`
- Reducción drástica de tiempo de respuesta: O(días) vs O(transacciones)
- Los snapshots se generan durante el seed (en producción, se actualizarían con un job nocturno)

### 2. Caché en Memoria

El servicio de summary implementa caché con TTL de 5 minutos:

```typescript
// Clave de caché basada en parámetros de consulta
const cacheKey = `sales_summary_${fechaInicio}_${fechaFin}`;
const cached = cache.get(cacheKey);
if (cached) return cached; // Hit!
```

### 3. Seguridad de Tokens

| Token | Almacenamiento | Expiración | Propósito |
|-------|----------------|------------|-----------|
| Access Token | Memoria (variable JS) | 15 minutos | Autenticación de requests |
| Refresh Token | Cookie HttpOnly | 7 días | Renovar access token |

**¿Por qué HttpOnly para el refresh token?**
- No accesible via JavaScript → Inmune a ataques XSS
- El access token en memoria se pierde al cerrar pestaña (seguro)

### 4. Interceptor de Axios

El interceptor maneja automáticamente la renovación de tokens:

```
Request → 401 Error → Refresh Token → Nuevo Access Token → Retry Request
```

Sin intervención del usuario.

## Documentación de Endpoints

### Autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/auth/login` | Iniciar sesión |
| POST | `/auth/refresh` | Renovar access token |
| POST | `/auth/logout` | Cerrar sesión |

### Ventas (Requieren autenticación)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/sales` | Obtener ventas con filtro de fechas |
| GET | `/sales/summary` | Obtener KPIs (cacheado) |
| GET | `/sales/daily` | Ventas agrupadas por día |

**Parámetros de consulta:**
- `fecha_inicio`: Fecha inicial (YYYY-MM-DD)
- `fecha_fin`: Fecha final (YYYY-MM-DD)

📚 **Documentación interactiva con Swagger:** `http://localhost:3001/api-docs`

## Instalación y Uso

### Requisitos
- Node.js 18+
- Docker y Docker Compose

### 1. Clonar e instalar dependencias

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Iniciar base de datos

```bash
# Desde la raíz del proyecto
docker-compose up -d
```

### 3. Configurar y migrar base de datos

```bash
cd backend
npx prisma migrate dev --name init
npm run prisma:seed
```

### 4. Iniciar aplicación

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 5. Acceder

- **Frontend:** http://localhost:5173
- **API Docs:** http://localhost:3001/api-docs

### Credenciales de prueba

- **Email:** admin@example.com
- **Password:** password123

## Tests

```bash
cd backend
npm test
```

## Estructura del Proyecto

```
sales-app/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuración
│   │   ├── middleware/     # Auth middleware
│   │   ├── routes/         # Endpoints
│   │   ├── services/       # Lógica de negocio
│   │   └── utils/          # JWT, Cache
│   ├── prisma/             # Schema y seed
│   └── tests/              # Tests unitarios
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios + Interceptor
│   │   ├── components/     # Componentes React
│   │   ├── hooks/          # Custom hooks
│   │   └── pages/          # Páginas
│   └── public/
└── docker-compose.yml
```
