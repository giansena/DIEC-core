# 👥 Referencia de Usuarios - DIEC-core Login

## Usuarios Disponibles

Estos son los 6 usuarios predefinidos en el sistema de login de DIEC-core:

### 1. Pamela Pérez
- **Usuario:** `pamela_perez`
- **Contraseña:** `mesa-nube-lapiz`
- **Nombre Completo:** Pamela Pérez

### 2. Alen García
- **Usuario:** `alen_garcia`
- **Contraseña:** `puente-cobre-rio`
- **Nombre Completo:** Alen García

### 3. Nataniel Goyechea
- **Usuario:** `nataniel_goyechea`
- **Contraseña:** `libro-sombra-valle`
- **Nombre Completo:** Nataniel Goyechea

### 4. Roberto Martín
- **Usuario:** `roberto_martin`
- **Contraseña:** `llave-piedra-sol`
- **Nombre Completo:** Roberto Martín

### 5. David Maglione
- **Usuario:** `david_maglione`
- **Contraseña:** `motor-arena-farol`
- **Nombre Completo:** David Maglione

### 6. DIEC SAS
- **Usuario:** `diec_sas`
- **Contraseña:** `plano-acero-campo`
- **Nombre Completo:** DIEC SAS

---

## 🧪 Prueba Rápida

Para probar el login local:

```bash
# 1. Iniciar servidor local
npm run dev

# 2. Abrir en navegador
# http://localhost:5173

# 3. Usar cualquier credencial arriba
# Ejemplo:
Usuario: pamela_perez
Contraseña: mesa-nube-lapiz

# 4. Deberías ver el dashboard con 4 botones
```

---

## 🔐 Seguridad

⚠️ **NOTA IMPORTANTE:**

Estos usuarios y contraseñas están **hardcodeados en el frontend** (src/components/Login.jsx) solo para propósitos de MVP/desarrollo.

**Para producción, implementar:**
- Backend API para autenticación
- Hashing de contraseñas con bcrypt
- JWT tokens
- Base de datos segura
- 2FA/MFA
- Rate limiting en intentos de login

---

## 📋 Ubicación del Código

Los usuarios están definidos en:

```
src/components/Login.jsx
```

Búsca por:
```javascript
const USERS = [
  { name: "Pamela Pérez", username: "pamela_perez", password: "mesa-nube-lapiz" },
  // ... etc
];
```

---

## 🌐 Acceso en Azure

Una vez desplegado en Azure:

```
URL: https://diec-core.azurewebsites.net
```

Usa los mismos usuarios y contraseñas arriba.

---

## ✨ Características del Login

✓ Validación de credenciales
✓ Toggle para mostrar/ocultar contraseña
✓ Mensajes de error claros
✓ Sesión persiste en localStorage
✓ Logo DIEC visible
✓ Diseño responsivo (móvil/desktop)
✓ Tipografía Plus Jakarta Sans
✓ Colores verdes-grisáceos

---

## 🔄 Cambiar Usuarios (Desarrollo)

Para agregar o modificar usuarios durante desarrollo:

1. Abre `src/components/Login.jsx`
2. Encuentra el array `USERS`
3. Modifica según necesites
4. Recarga el navegador (dev server se recarga automáticamente)

---

## 📞 Soporte

¿Problemas de login?

1. Verifica que escribiste usuario y contraseña correctamente (mayúsculas/minúsculas importan)
2. Revisa la consola del navegador (F12) para ver errores
3. Limpia localStorage: `localStorage.clear()` en consola
4. Recarga la página

---

**¡Listo para probar!** 🚀
