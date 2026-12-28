# SecureNotes API — INF-781 Examen 3er Parcial

API REST segura de notas personales con autenticación JWT (Access + Refresh), gestión de sesiones con cookies httpOnly, rotación de tokens y control de acceso por propietario.

**Stack:** NestJS 11 · PostgreSQL · TypeORM · argon2 · passport-jwt

---

**Demo (documentación interactiva):** https://securenotes-api-kyokox1.vercel.app

Regístrate con un correo inventado. Los datos son de ejemplo y cualquiera puede modificarlos: no uses información real.

## Características

- Registro, inicio y cierre de sesión, con lista de sesiones activas.
- Creación, consulta, edición y borrado de notas privadas.
- Rotación de refresh tokens. Si uno se reutiliza, se cierran todas las sesiones del usuario.
- Documentación interactiva con Swagger en `/api`.

---

## Requisitos previos

- Node.js 20 LTS o superior
- PostgreSQL 14 o superior en ejecución
- NestJS CLI instalado globalmente

```bash
npm install -g @nestjs/cli
```

---

## 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd inf781-examen-securenotes
```

---

## 2. Instalar dependencias

```bash
npm install
```

---

## 3. Configurar variables de entorno

Copia el archivo de ejemplo y completa los valores:

```bash
cp .env.example .env
```

Edita `.env` con tus datos reales:

```env
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=tu_password_aqui
DATABASE_NAME=securenotes_db

JWT_ACCESS_SECRET=un-secreto-largo-y-aleatorio-para-access-token
JWT_REFRESH_SECRET=otro-secreto-distinto-largo-y-aleatorio-para-refresh
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
```

> **Importante:** Nunca subas el archivo `.env` al repositorio. Ya está incluido en `.gitignore`.

---

## 4. Crear la base de datos

Conéctate a PostgreSQL y ejecuta:

```sql
CREATE DATABASE securenotes_db;
```

Con psql:

```bash
psql -U postgres -c "CREATE DATABASE securenotes_db;"
```

> Las tablas se crean automáticamente al arrancar 

---

## 5. Arrancar la aplicación

```bash
npm run start:dev
```

La API estará disponible en: `http://localhost:3000`

---

Documentación interactiva: `http://localhost:3000/api`

### Uso rápido desde Swagger

1. Ejecuta `POST /auth/register` con un correo y una contraseña de al menos 8 caracteres.
2. Copia el `accessToken` de la respuesta, pulsa **Authorize** y pégalo.
3. Crea y consulta notas desde los endpoints de `/notes`.

---

## Endpoints disponibles

### Autenticación

| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| POST | `/auth/register` | Registra un usuario nuevo | — |
| POST | `/auth/login` | Inicia sesión | — |
| POST | `/auth/refresh` | Renueva el access token (desde cookie) | Cookie |
| GET | `/auth/me` | Datos del usuario autenticado | Bearer |
| POST | `/auth/logout` | Cierra la sesión actual | Cookie |
| GET | `/auth/sessions` | Lista sesiones activas | Bearer |

### Notas (todas requieren Bearer token)

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/notes` | Crea una nota |
| GET | `/notes` | Lista las notas del usuario |
| GET | `/notes/:id` | Obtiene una nota propia |
| PATCH | `/notes/:id` | Actualiza una nota propia |
| DELETE | `/notes/:id` | Elimina una nota propia |

> Las operaciones sobre notas ajenas devuelven `404` (anti-IDOR).

---

## Flujo de pruebas (Postman / Bruno)

### 1. Registro
```
POST http://localhost:3000/auth/register
Content-Type: application/json

{ "email": "usuario@test.com", "password": "password123" }
```
Respuesta: `{ "accessToken": "eyJ..." }` + cookie `refreshToken` (httpOnly).

### 2. Login
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "email": "usuario@test.com", "password": "password123" }
```

### 3. Rutas protegidas
```
GET http://localhost:3000/auth/me
Authorization: Bearer <accessToken>
```

### 4. Crear nota
```
POST http://localhost:3000/notes
Authorization: Bearer <accessToken>
Content-Type: application/json

{ "title": "Mi nota", "content": "Contenido de prueba" }
```

### 5. Renovar access token
```
POST http://localhost:3000/auth/refresh
```
No requiere body ni Authorization. Postman envía la cookie automáticamente.

### 6. Logout
```
POST http://localhost:3000/auth/logout
```

---

## Seguridad implementada

- Contraseñas hasheadas con **argon2** (nunca se almacena texto plano)
- **Access token** de vida corta (15 min) firmado con secreto propio
- **Refresh token** de vida larga (7 días) en cookie **httpOnly + SameSite=strict**
- **Rotación** de refresh token en cada renovación
- **Detección de reúso**: si se presenta un refresh ya rotado, se revocan todas las sesiones
- **Logout** con revocación real del lado del servidor
- **Control de acceso por objeto** (anti-IDOR): cada usuario accede solo a sus propias notas
- Validación de entrada con **class-validator** y `ValidationPipe` global
- Secretos cargados desde **variables de entorno** (nunca hardcodeados)