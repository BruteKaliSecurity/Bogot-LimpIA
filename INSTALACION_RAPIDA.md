# 🚀 Instalación Rápida - Línea 110 BogotáLimpIA

## Para tu amigo que va a clonar el repositorio

### 1️⃣ Clonar el Repositorio

```bash
git clone https://github.com/BruteKaliSecurity/Bogot-LimpIA.git
cd Bogot-LimpIA
```

---

### 2️⃣ Configurar Backend

```bash
cd backend

# Crear entorno virtual
python3 -m venv venv

# Activar entorno virtual
source venv/bin/activate  # macOS/Linux
# O: venv\Scripts\activate  # Windows

# Instalar dependencias
pip install -r requirements.txt

# Crear archivo .env
cp env.example .env

# Editar .env y agregar tu API Key de Google AI
# GOOGLE_AI_API_KEY=tu_api_key_aqui
```

---

### 3️⃣ Configurar Frontend

```bash
cd ../frontend

# Instalar dependencias
npm install

# (Opcional) Crear archivo .env para Google Maps
# VITE_API_URL=http://localhost:8000
# VITE_GOOGLE_MAPS_API_KEY=tu_google_maps_api_key_aqui
```

---

### 4️⃣ Ejecutar

**Terminal 1 - Backend:**
```bash
cd backend
python3 main.py
# O: uvicorn main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

---

### 5️⃣ Acceder

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Documentación API: http://localhost:8000/docs

---

## ⚠️ Requisitos

- Python 3.8+
- Node.js 18+
- API Key de Google AI (Gemini)
- (Opcional) API Key de Google Maps

---

## 📚 Documentación Completa

Ver `README.md` para más detalles.

---

¡Listo para empezar! 🎉

