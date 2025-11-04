# 📤 Instrucciones para Subir a GitHub

## ✅ Paso 1: Crear Repositorio en GitHub

1. Ve a [GitHub](https://github.com) e inicia sesión
2. Haz clic en el botón **"+"** (arriba a la derecha) → **"New repository"**
3. Configura el repositorio:
   - **Repository name**: `linea110-bogotalimpia` (o el nombre que prefieras)
   - **Description**: "Sistema de análisis y mejora de experiencia ciudadana para la Línea 110 de Bogotá"
   - **Visibility**: Público o Privado (según prefieras)
   - **NO marques** "Initialize this repository with a README" (ya tenemos uno)
   - **NO marques** "Add .gitignore" (ya tenemos uno)
   - **NO marques** "Choose a license" (puedes agregarlo después)
4. Haz clic en **"Create repository"**

---

## ✅ Paso 2: Conectar el Repositorio Local con GitHub

Después de crear el repositorio, GitHub te mostrará instrucciones. Ejecuta estos comandos:

```bash
cd /Users/troi/Desktop/ProjectBogotá

# Agregar el repositorio remoto (reemplaza TU_USUARIO y TU_REPO con tus datos)
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git

# Cambiar a la rama main (si es necesario)
git branch -M main

# Subir el código
git push -u origin main
```

---

## 🔑 Paso 3: Autenticación

Si GitHub te pide autenticación, puedes usar:

### Opción A: Personal Access Token (Recomendado)
1. Ve a GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Genera un nuevo token con permisos `repo`
3. Úsalo como contraseña cuando git lo pida

### Opción B: GitHub CLI
```bash
# Instalar GitHub CLI (si no lo tienes)
brew install gh

# Autenticarte
gh auth login
```

---

## 📝 Comandos Rápidos

Si ya tienes el repositorio creado, usa estos comandos:

```bash
# 1. Verificar estado
git status

# 2. Agregar cambios
git add .

# 3. Hacer commit
git commit -m "Descripción de los cambios"

# 4. Subir cambios
git push origin main
```

---

## ⚠️ Archivos Importantes que NO se Suben

Gracias al `.gitignore`, estos archivos NO se subirán a GitHub:
- ✅ `.env` (API keys)
- ✅ `bogotalimpia.db` (base de datos)
- ✅ `node_modules/` (dependencias)
- ✅ `dist/` (build de producción)
- ✅ `__pycache__/` (caché de Python)

---

## 📋 Archivos de Configuración

### Backend
Crea un archivo `backend/.env` con:
```env
GOOGLE_AI_API_KEY=tu_api_key_aqui
DATABASE_URL=sqlite:///./bogotalimpia.db
```

### Frontend
Crea un archivo `frontend/.env` con:
```env
VITE_API_URL=http://localhost:8000
VITE_GOOGLE_MAPS_API_KEY=tu_google_maps_api_key_aqui
```

**⚠️ IMPORTANTE**: Estos archivos `.env` NO se suben a GitHub (están en `.gitignore`)

---

## 🎯 Repositorio Listo

Una vez completado, tu código estará en GitHub y podrás:
- ✅ Compartir el proyecto
- ✅ Colaborar con otros
- ✅ Hacer seguimiento de cambios
- ✅ Desplegar desde GitHub

---

## 📚 Siguiente Paso Sugerido

Después de subir a GitHub, considera:
1. Agregar un `LICENSE` (MIT, Apache, etc.)
2. Configurar GitHub Actions para CI/CD
3. Agregar badges al README
4. Configurar GitHub Pages (si quieres documentación)

---

¿Necesitas ayuda con algún paso específico?

