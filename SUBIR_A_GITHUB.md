# 🚀 Cómo Subir el Código a GitHub

## ✅ Estado Actual

- ✅ Repositorio Git inicializado
- ✅ Todos los archivos agregados y commiteados
- ✅ Repositorio remoto configurado: `https://github.com/BruteKaliSecurity/Bogot-LimpIA.git`
- ⏳ Pendiente: Autenticación para hacer push

---

## 🔑 PASO 1: Crear Personal Access Token

1. Ve a: https://github.com/settings/tokens
2. Haz clic en **"Generate new token"** → **"Generate new token (classic)"**
3. Configura el token:
   - **Note**: "Bogot-LimpIA - Local Development"
   - **Expiration**: Elige una duración (90 días, 1 año, etc.)
   - **Scopes**: Marca **`repo`** (esto incluye todos los permisos de repositorio)
4. Haz clic en **"Generate token"**
5. **⚠️ IMPORTANTE**: Copia el token inmediatamente (solo se muestra una vez)
   - Se verá algo como: `ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

---

## 📤 PASO 2: Subir el Código

Ejecuta este comando en la terminal:

```bash
cd /Users/troi/Desktop/ProjectBogotá
git push -u origin main
```

Cuando te pida credenciales:
- **Username**: `BruteKaliSecurity`
- **Password**: Pega el **Personal Access Token** que creaste (NO tu contraseña de GitHub)

---

## 🔄 Comandos para Futuros Cambios

Una vez configurado, para futuros cambios:

```bash
# Ver cambios
git status

# Agregar cambios
git add .

# Hacer commit
git commit -m "Descripción de los cambios"

# Subir cambios
git push origin main
```

---

## 💡 Alternativa: Guardar Credenciales

Para no tener que ingresar el token cada vez, puedes configurar Git Credential Helper:

```bash
# macOS
git config --global credential.helper osxkeychain

# Luego haz push normalmente, y el token se guardará en el keychain
git push -u origin main
```

---

## ✅ Verificación

Después de hacer push, verifica en:
https://github.com/BruteKaliSecurity/Bogot-LimpIA

Deberías ver todos los archivos del proyecto.

---

¿Necesitas ayuda con algún paso?

