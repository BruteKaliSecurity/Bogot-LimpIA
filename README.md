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

### Tecnologías
- **Backend robusto**: FastAPI con integración completa de Google AI SDK
- **Frontend moderno**: React + Vite con Tailwind CSS y animaciones con Framer Motion
- **Interfaz especializada**: Diseño enfocado en análisis de experiencia ciudadana
- **API RESTful**: Endpoints bien estructurados para chat y análisis

## 📋 Requisitos Previos

- Python 3.8 o superior
- Node.js 18 o superior
- npm o yarn
- Una API Key de Google AI (Gemini)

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
```

Para obtener una API Key:
1. Ve a [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Crea una nueva API Key
3. Copia la clave en tu archivo `.env`

### Frontend

1. Navega al directorio del frontend:
```bash
cd frontend
```

2. Instala las dependencias:
```bash
npm install
```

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

## 🎨 Tecnologías Utilizadas

### Backend
- **FastAPI**: Framework web moderno y rápido
- **Google Generative AI**: SDK oficial de Google AI
- **Python-dotenv**: Gestión de variables de entorno
- **Uvicorn**: Servidor ASGI de alto rendimiento

### Frontend
- **React 18**: Biblioteca de UI
- **Vite**: Build tool rápida
- **Tailwind CSS**: Framework de utilidades CSS
- **Framer Motion**: Animaciones fluidas
- **Axios**: Cliente HTTP
- **Lucide React**: Iconos modernos

## 📁 Estructura del Proyecto

```
ProjectBogotá/
├── backend/
│   ├── main.py              # Aplicación FastAPI principal
│   ├── requirements.txt     # Dependencias Python
│   ├── .env.example         # Ejemplo de variables de entorno
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Componente principal
│   │   ├── main.jsx         # Punto de entrada
│   │   └── index.css        # Estilos globales
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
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

## 🚧 Mejoras Futuras

- [ ] Integración con datos reales de la Línea 110
- [ ] Análisis de sentimiento de conversaciones
- [ ] Dashboard de métricas de experiencia
- [ ] Exportar análisis a reportes PDF
- [ ] Comparación de experiencias antes/después
- [ ] Integración con herramientas de investigación de usuarios
- [ ] Persistencia de análisis en base de datos
- [ ] API para integrar con otros sistemas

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

