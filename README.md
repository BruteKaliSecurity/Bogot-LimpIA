# Línea 110 - BogotáLimpIA

Un agente de IA especializado en análisis y mejora de experiencia ciudadana para la gestión de residuos en Bogotá, construido con Google AI SDK (Gemini), backend en Python (FastAPI) y frontend en React.

## 🎯 Propósito

Este proyecto está diseñado para **entender y rediseñar la experiencia ciudadana** que ofrece la Línea 110 para la gestión de residuos, con enfoque en identificar funcionalidades y formas de mejora dentro del canal de WhatsApp, contribuyendo a una gestión más efectiva, cercana y accesible.

## 🚀 Características

### Funcionalidades Principales
- **Análisis de Experiencia Ciudadana**: Identifica puntos de fricción y oportunidades de mejora
- **Categorización Automática**: Clasifica solicitudes (recogida, información, reclamos, sugerencias)
- **Propuestas de Mejora**: Genera recomendaciones específicas para el canal de WhatsApp
- **Insights Automáticos**: Extrae hallazgos clave de conversaciones y experiencias
- **Sistema de Análisis Estructurado**: Panel visual con categorías, insights, mejoras y recomendaciones
- **Historial de Conversaciones**: Persistencia completa con SQLite, búsqueda y filtros
- **Plantillas Inteligentes**: Sistema de plantillas con sugerencias automáticas según contexto
- **Google Maps Integrado**: Visualización de puntos de recolección y geolocalización
- **Dashboard de Métricas**: Gráficos y estadísticas de conversaciones y tendencias

### Tecnologías
- **Backend robusto**: FastAPI con integración completa de Google AI SDK (Gemini)
- **Base de datos**: SQLite con SQLAlchemy ORM
- **Frontend moderno**: React + Vite con Tailwind CSS y animaciones con Framer Motion
- **Visualización**: Recharts para gráficos y estadísticas
- **Mapas**: Google Maps API para puntos de recolección
- **Interfaz especializada**: Diseño glassmorphism con animaciones fluidas
- **API RESTful**: Endpoints bien estructurados para chat, análisis, templates y métricas

## 📋 Requisitos Previos

- Python 3.8 o superior
- Node.js 18 o superior
- npm o yarn
- Una API Key de Google AI (Gemini)
- (Opcional) Google Maps API Key para funcionalidad de mapas

## 🔧 Instalación

### Backend

1. Navega al directorio del backend:
```bash
cd backend
```

2. Crea un entorno virtual:
```bash
python -m venv venv
```

3. Activa el entorno virtual:
- En macOS/Linux:
```bash
source venv/bin/activate
```
- En Windows:
```bash
venv\Scripts\activate
```

4. Instala las dependencias:
```bash
pip install -r requirements.txt
```

5. Configura tu API Key:
```bash
cp env.example .env
```

Edita el archivo `.env` y agrega tu API Key de Google AI:
```
GOOGLE_AI_API_KEY=tu_api_key_aqui
DATABASE_URL=sqlite:///./bogotalimpia.db
```

Para obtener una API Key:
1. Ve a [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Crea una nueva API Key
3. Copia la clave en tu archivo `.env`

**Nota**: La base de datos SQLite se creará automáticamente al iniciar el backend.

### Frontend

1. Navega al directorio del frontend:
```bash
cd frontend
```

2. Instala las dependencias:
```bash
npm install
```

3. (Opcional) Configura Google Maps API Key:
Crea un archivo `.env` en el directorio `frontend`:
```
VITE_API_URL=http://localhost:8000
VITE_GOOGLE_MAPS_API_KEY=tu_google_maps_api_key_aqui
```

**Nota**: Si no configuras Google Maps, el mapa mostrará un mensaje informativo pero el resto de funcionalidades funcionarán normalmente.

## 🏃 Ejecución

### Backend

Desde el directorio `backend`:
```bash
python main.py
```

O usando uvicorn directamente:
```bash
uvicorn main:app --reload --port 8000
```

El backend estará disponible en `http://localhost:8000`

### Frontend

Desde el directorio `frontend`:
```bash
npm run dev
```

El frontend estará disponible en `http://localhost:5173`

## 📡 API Endpoints

### `GET /`
Endpoint de bienvenida con información del propósito del servicio

### `GET /health`
Verifica el estado del servicio y la configuración de la API Key

### `POST /api/chat`
Envia un mensaje al agente especializado en gestión de residuos

**Body:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "Tuve problemas para solicitar la recogida de residuos por WhatsApp"
    }
  ],
  "model": "gemini-pro",
  "analyze_mode": false
}
```

**Response:**
```json
{
  "message": "Entiendo tu situación. Analicemos los puntos de fricción...",
  "model": "gemini-pro",
  "analysis": null
}
```

### `POST /api/analyze`
Analiza una conversación completa para identificar mejoras en la experiencia

**Body:**
```json
{
  "conversation": [
    {
      "role": "user",
      "content": "Experiencia con la Línea 110..."
    }
  ],
  "focus_area": "usabilidad" // opcional: "usabilidad", "accesibilidad", "efectividad"
}
```

**Response:**
```json
{
  "category": "solicitud_recogida",
  "insights": [
    "Punto de fricción identificado en el proceso de solicitud",
    "Falta de claridad en los pasos requeridos"
  ],
  "improvements": [
    "Simplificar el flujo de solicitud",
    "Agregar confirmación visual del proceso"
  ],
  "recommendations": [
    "Implementar menús interactivos en WhatsApp",
    "Agregar chatbot con respuestas rápidas"
  ]
}
```

### `GET /api/categories`
Obtiene las categorías disponibles para clasificar solicitudes

### `POST /api/chat/stream`
Endpoint para streaming de respuestas (Server-Sent Events)

### `GET /api/models`
Obtiene la lista de modelos disponibles de Google AI

### `GET /api/templates`
Obtiene plantillas disponibles. Parámetros opcionales: `category`, `search`

### `GET /api/templates/suggest`
Sugiere plantillas basadas en un mensaje. Parámetros: `message`, `category` (opcional)

### `POST /api/templates/{template_id}/use`
Marca una plantilla como usada (incrementa contador)

### `GET /api/conversations`
Lista conversaciones con paginación. Parámetros: `skip`, `limit`, `search`, `category`

### `GET /api/conversations/{conversation_id}`
Obtiene una conversación específica con todos sus mensajes

### `DELETE /api/conversations/{conversation_id}`
Elimina una conversación

### `GET /api/metrics`
Obtiene métricas agregadas del sistema (conversaciones, mensajes, categorías, tendencias)

## 🎨 Tecnologías Utilizadas

### Backend
- **FastAPI**: Framework web moderno y rápido
- **Google Generative AI**: SDK oficial de Google AI (Gemini)
- **SQLAlchemy**: ORM para base de datos
- **SQLite**: Base de datos local
- **Python-dotenv**: Gestión de variables de entorno
- **Uvicorn**: Servidor ASGI de alto rendimiento
- **Pydantic**: Validación de datos

### Frontend
- **React 18**: Biblioteca de UI
- **Vite**: Build tool rápida
- **Tailwind CSS**: Framework de utilidades CSS
- **Framer Motion**: Animaciones fluidas
- **Recharts**: Gráficos y visualización de datos
- **Google Maps API**: Mapas interactivos
- **Axios**: Cliente HTTP
- **Lucide React**: Iconos modernos
- **date-fns**: Manipulación de fechas

## 📁 Estructura del Proyecto

```
ProjectBogotá/
├── backend/
│   ├── main.py              # Aplicación FastAPI principal
│   ├── database.py          # Configuración de base de datos
│   ├── models.py            # Modelos de SQLAlchemy
│   ├── schemas.py           # Esquemas Pydantic
│   ├── crud.py              # Operaciones CRUD
│   ├── requirements.txt     # Dependencias Python
│   ├── env.example          # Ejemplo de variables de entorno
│   ├── .gitignore
│   └── bogotalimpia.db     # Base de datos SQLite (no se sube a Git)
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Componente principal
│   │   ├── main.jsx         # Punto de entrada
│   │   ├── index.css        # Estilos globales
│   │   ├── components/      # Componentes React
│   │   │   ├── ConversationHistory.jsx
│   │   │   ├── ConversationItem.jsx
│   │   │   ├── DashboardMetrics.jsx
│   │   │   ├── Filters.jsx
│   │   │   ├── MapView.jsx
│   │   │   ├── QuickTemplates.jsx
│   │   │   └── SearchBar.jsx
│   │   └── hooks/           # Custom hooks
│   │       └── useConversations.js
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── README.md
└── .gitignore
```

## 🔒 Seguridad

- ⚠️ **Nunca compartas tu API Key públicamente**
- ⚠️ Asegúrate de que el archivo `.env` esté en `.gitignore`
- ⚠️ En producción, usa variables de entorno del servidor

## 💡 Casos de Uso

### Análisis de Experiencia Ciudadana
1. **Simular conversaciones**: Describe experiencias reales o hipotéticas con la Línea 110
2. **Analizar fricciones**: El agente identifica puntos de dificultad en el proceso
3. **Obtener recomendaciones**: Recibe propuestas específicas para mejorar el canal de WhatsApp

### Identificación de Mejoras
- **Categorización automática** de tipos de solicitudes
- **Insights estructurados** sobre la experiencia
- **Propuestas concretas** de funcionalidades para WhatsApp
- **Recomendaciones** basadas en mejores prácticas

### Prototipado de Soluciones
- Usa el análisis para priorizar mejoras
- Identifica funcionalidades críticas para implementar
- Documenta hallazgos de investigación de usuarios

## ✨ Funcionalidades Implementadas

- [x] ✅ Persistencia de datos con SQLite
- [x] ✅ Historial completo de conversaciones
- [x] ✅ Sistema de plantillas inteligentes
- [x] ✅ Sugerencias automáticas de plantillas
- [x] ✅ Integración con Google Maps
- [x] ✅ Dashboard de métricas y estadísticas
- [x] ✅ Búsqueda y filtros de conversaciones
- [x] ✅ Análisis estructurado de experiencias
- [x] ✅ Mejoras gráficas con glassmorphism
- [x] ✅ Animaciones fluidas y modernas

## 🚧 Mejoras Futuras

- [ ] Integración con WhatsApp Business API
- [ ] Análisis de sentimiento de conversaciones
- [ ] Exportar análisis a reportes PDF
- [ ] Comparación de experiencias antes/después
- [ ] Reconocimiento de imágenes con IA
- [ ] Sistema de notificaciones proactivas
- [ ] PWA (Progressive Web App)
- [ ] Multiidioma

## 📝 Licencia

Este proyecto es de código abierto y está disponible para uso personal y educativo.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request para cualquier mejora.

## 📊 Ejemplo de Uso

1. **Inicia una conversación** describiendo una experiencia con la Línea 110
   ```
   "Intenté solicitar la recogida de residuos voluminosos por WhatsApp pero el proceso fue confuso"
   ```

2. **Interactúa con el agente** para profundizar en detalles
   ```
   "¿Qué mejoras sugerirías para hacer el proceso más claro?"
   ```

3. **Usa el botón "Analizar Experiencia"** para obtener un análisis estructurado con:
   - Categorización de la solicitud
   - Insights clave
   - Mejoras propuestas
   - Recomendaciones específicas para WhatsApp

4. **Usa los insights** para prototipar soluciones y priorizar mejoras

---

## 🎓 Contexto del Proyecto

Este proyecto forma parte de los procesos de innovación de iBO, enfocados en comprender y mejorar la experiencia ciudadana en la gestión de residuos a través de la Línea 110.

**Objetivo**: Identificar funcionalidades y formas de mejora dentro del canal de WhatsApp para contribuir a una gestión más efectiva, cercana y accesible de los residuos.

---

¡Construyamos juntos mejores experiencias ciudadanas! 🌱✨

