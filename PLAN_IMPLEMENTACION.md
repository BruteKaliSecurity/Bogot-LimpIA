# 📋 Plan de Implementación - Persistencia y Historial

## 🎯 Objetivos
1. ✅ Persistencia de datos con SQLite
2. ✅ Historial de conversaciones en el frontend
3. ✅ Sistema completo de gestión de conversaciones

---

## 📦 NECESITAMOS PARA BACKEND

### 1. Dependencias Python Adicionales

```txt
# Base de datos SQLite (incluida en Python, pero necesitamos ORM)
sqlalchemy==2.0.23          # ORM para trabajar con base de datos
alembic==1.12.1             # Migraciones de base de datos (opcional pero recomendado)

# Ya tenemos:
# fastapi (✅)
# python-dotenv (✅)
# google-generativeai (✅)
# pydantic (✅)
```

### 2. Estructura de Base de Datos

**Tablas necesarias:**

#### Tabla: `conversations`
```sql
- id (INTEGER PRIMARY KEY)
- title (TEXT) - Título generado automáticamente
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
- message_count (INTEGER)
```

#### Tabla: `messages`
```sql
- id (INTEGER PRIMARY KEY)
- conversation_id (INTEGER, FOREIGN KEY)
- role (TEXT) - 'user' o 'assistant'
- content (TEXT)
- created_at (TIMESTAMP)
- sequence_order (INTEGER) - Orden en la conversación
```

#### Tabla: `analyses`
```sql
- id (INTEGER PRIMARY KEY)
- conversation_id (INTEGER, FOREIGN KEY)
- category (TEXT)
- insights (TEXT/JSON)
- improvements (TEXT/JSON)
- recommendations (TEXT/JSON)
- created_at (TIMESTAMP)
```

### 3. Archivos Nuevos a Crear

```
backend/
├── database.py          # Configuración de SQLAlchemy y conexión
├── models.py            # Modelos de base de datos (Conversation, Message, Analysis)
├── schemas.py           # Esquemas Pydantic para validación
├── crud.py              # Operaciones CRUD (Create, Read, Update, Delete)
└── main.py              # Modificado para usar base de datos
```

---

## 🎨 NECESITAMOS PARA FRONTEND

### 1. Dependencias NPM Adicionales

```json
{
  "dependencies": {
    // Ya tenemos:
    // "react": "^18.2.0" ✅
    // "axios": "^1.6.2" ✅
    // "framer-motion": "^10.16.16" ✅
    // "lucide-react": "^0.294.0" ✅
    
    // Nuevas:
    "date-fns": "^2.30.0"           // Para formatear fechas
    "react-datepicker": "^4.21.0"    // Para seleccionar fechas (opcional)
  }
}
```

### 2. Componentes Nuevos a Crear

```
frontend/src/
├── components/
│   ├── ConversationHistory.jsx    # Panel lateral con historial
│   ├── ConversationItem.jsx       # Item individual de conversación
│   ├── SearchBar.jsx              # Barra de búsqueda
│   └── Filters.jsx                # Filtros de búsqueda
├── hooks/
│   └── useConversations.js        # Hook para gestionar conversaciones
└── App.jsx                         # Modificado para incluir historial
```

### 3. Estados y Funcionalidades Nuevas

**Estados adicionales en App.jsx:**
- `conversations` - Lista de todas las conversaciones
- `currentConversationId` - ID de conversación actual
- `showHistory` - Mostrar/ocultar panel de historial
- `searchQuery` - Búsqueda en historial
- `filterCategory` - Filtro por categoría

---

## 🔧 PASOS DE IMPLEMENTACIÓN

### Fase 1: Backend - Base de Datos

#### Paso 1.1: Instalar dependencias
```bash
cd backend
pip install sqlalchemy alembic
```

#### Paso 1.2: Crear estructura de base de datos
- `database.py`: Conexión a SQLite
- `models.py`: Definir tablas (Conversation, Message, Analysis)
- `schemas.py`: Esquemas Pydantic

#### Paso 1.3: Crear operaciones CRUD
- `crud.py`: Funciones para crear, leer, actualizar conversaciones

#### Paso 1.4: Modificar `main.py`
- Integrar base de datos en endpoints existentes
- Crear nuevos endpoints:
  - `GET /api/conversations` - Listar conversaciones
  - `GET /api/conversations/{id}` - Obtener conversación específica
  - `POST /api/conversations` - Crear nueva conversación
  - `DELETE /api/conversations/{id}` - Eliminar conversación
  - `GET /api/conversations/search` - Buscar conversaciones

---

### Fase 2: Backend - Integración

#### Paso 2.1: Modificar endpoint `/api/chat`
- Guardar mensajes en base de datos
- Crear/actualizar conversación
- Retornar ID de conversación

#### Paso 2.2: Modificar endpoint `/api/analyze`
- Guardar análisis en base de datos
- Vincular con conversación

---

### Fase 3: Frontend - Historial

#### Paso 3.1: Crear componente ConversationHistory
- Panel lateral colapsable
- Lista de conversaciones
- Indicadores visuales (fecha, cantidad de mensajes)

#### Paso 3.2: Integrar en App.jsx
- Agregar botón para mostrar/ocultar historial
- Cargar conversaciones al iniciar
- Navegar entre conversaciones

#### Paso 3.3: Funcionalidades de búsqueda
- Barra de búsqueda
- Filtros por categoría
- Filtros por fecha

---

## 📊 ENDPOINTS NUEVOS DEL BACKEND

### 1. Listar Conversaciones
```
GET /api/conversations
Query params:
- skip: int (paginación)
- limit: int (paginación)
- search: str (búsqueda)
- category: str (filtro)

Response:
{
  "conversations": [...],
  "total": 10,
  "page": 1
}
```

### 2. Obtener Conversación
```
GET /api/conversations/{conversation_id}

Response:
{
  "id": 1,
  "title": "Solicitud de recogida...",
  "messages": [...],
  "created_at": "...",
  "analysis": {...}
}
```

### 3. Crear Conversación
```
POST /api/conversations

Body:
{
  "title": "Nueva conversación"
}

Response:
{
  "id": 1,
  "title": "...",
  "created_at": "..."
}
```

### 4. Eliminar Conversación
```
DELETE /api/conversations/{conversation_id}

Response:
{
  "success": true,
  "message": "Conversación eliminada"
}
```

### 5. Buscar Conversaciones
```
GET /api/conversations/search?q=texto&category=solicitud_recogida

Response:
{
  "conversations": [...],
  "total": 5
}
```

---

## 🎨 UI/UX DEL FRONTEND

### Panel de Historial (Sidebar)

**Posición**: Lateral izquierdo, colapsable

**Contenido**:
- Header con título "Historial"
- Botón de búsqueda
- Filtros (categoría, fecha)
- Lista de conversaciones
- Cada item muestra:
  - Título/preview del primer mensaje
  - Fecha
  - Cantidad de mensajes
  - Categoría (badge)
  - Botón de eliminar

**Comportamiento**:
- Click en conversación → Carga mensajes en el chat
- Click en "Nueva conversación" → Limpia chat actual
- Búsqueda en tiempo real
- Scroll infinito (paginación)

---

## 📁 ESTRUCTURA DE ARCHIVOS FINAL

```
backend/
├── main.py              # Modificado
├── database.py          # NUEVO
├── models.py            # NUEVO
├── schemas.py           # NUEVO
├── crud.py              # NUEVO
├── requirements.txt     # Actualizado
├── .env                 # Sin cambios
└── bogotalimpia.db     # NUEVO (base de datos SQLite)

frontend/
├── src/
│   ├── App.jsx          # Modificado
│   ├── components/      # NUEVO
│   │   ├── ConversationHistory.jsx
│   │   ├── ConversationItem.jsx
│   │   ├── SearchBar.jsx
│   │   └── Filters.jsx
│   ├── hooks/           # NUEVO
│   │   └── useConversations.js
│   ├── main.jsx
│   └── index.css
└── package.json         # Actualizado
```

---

## ⚙️ CONFIGURACIÓN NECESARIA

### Backend (.env)
```env
# Ya existe
GOOGLE_AI_API_KEY=tu_api_key

# Nueva (opcional, para configurar ruta de DB)
DATABASE_URL=sqlite:///./bogotalimpia.db
```

### Frontend (.env o vite.config.js)
```env
# Ya existe
VITE_API_URL=http://localhost:8000

# No se necesitan nuevas variables
```

---

## 🚀 ORDEN DE IMPLEMENTACIÓN SUGERIDO

1. **Backend - Base de datos** (2-3 horas)
   - Crear estructura de base de datos
   - Implementar modelos
   - Crear operaciones CRUD básicas

2. **Backend - Integración** (1-2 horas)
   - Modificar endpoints existentes
   - Crear nuevos endpoints de conversaciones
   - Probar con Postman/curl

3. **Frontend - Componentes** (2-3 horas)
   - Crear componente de historial
   - Crear componentes de búsqueda/filtros
   - Integrar en App.jsx

4. **Frontend - Funcionalidad** (1-2 horas)
   - Conectar con API
   - Implementar navegación entre conversaciones
   - Agregar funcionalidades de búsqueda

5. **Testing y Ajustes** (1 hora)
   - Probar flujo completo
   - Ajustar UI/UX
   - Corregir bugs

**Tiempo total estimado**: 7-11 horas

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

### Backend
- [ ] Instalar sqlalchemy y alembic
- [ ] Crear database.py
- [ ] Crear models.py (Conversation, Message, Analysis)
- [ ] Crear schemas.py
- [ ] Crear crud.py con operaciones CRUD
- [ ] Modificar main.py para usar base de datos
- [ ] Crear endpoint GET /api/conversations
- [ ] Crear endpoint GET /api/conversations/{id}
- [ ] Crear endpoint DELETE /api/conversations/{id}
- [ ] Crear endpoint GET /api/conversations/search
- [ ] Modificar POST /api/chat para guardar en DB
- [ ] Modificar POST /api/analyze para guardar en DB
- [ ] Probar todos los endpoints

### Frontend
- [ ] Instalar date-fns
- [ ] Crear componente ConversationHistory.jsx
- [ ] Crear componente ConversationItem.jsx
- [ ] Crear componente SearchBar.jsx
- [ ] Crear componente Filters.jsx
- [ ] Crear hook useConversations.js
- [ ] Modificar App.jsx para incluir historial
- [ ] Implementar carga de conversaciones
- [ ] Implementar navegación entre conversaciones
- [ ] Implementar búsqueda
- [ ] Implementar filtros
- [ ] Implementar eliminación de conversaciones
- [ ] Agregar estilos y animaciones
- [ ] Probar en diferentes tamaños de pantalla

---

## 🎯 RESULTADO ESPERADO

Al finalizar tendrás:

1. **Base de datos SQLite** funcionando con:
   - Conversaciones guardadas
   - Mensajes guardados
   - Análisis guardados

2. **Frontend con historial** que permite:
   - Ver todas las conversaciones
   - Buscar conversaciones
   - Filtrar por categoría/fecha
   - Navegar entre conversaciones
   - Eliminar conversaciones
   - Cargar conversaciones anteriores

3. **Persistencia completa**:
   - Las conversaciones se guardan automáticamente
   - No se pierden al recargar la página
   - Historial completo disponible

---

## 📝 NOTAS IMPORTANTES

- **SQLite es perfecto para desarrollo**: No necesita servidor, archivo local
- **Fácil migración a PostgreSQL**: Si más adelante necesitas, el código es similar
- **Backup simple**: Solo copiar el archivo .db
- **Sin configuración compleja**: Funciona out-of-the-box

---

¿Quieres que empiece a implementar estas funcionalidades? Puedo empezar por:
1. Backend (base de datos primero)
2. Frontend (historial primero)
3. Ambos en paralelo

Dime cómo prefieres proceder y comenzamos! 🚀

