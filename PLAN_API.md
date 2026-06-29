# PLAN_API.md

Plan para crear la API y actualizar el frontend para consumirla.

## Objetivo

- Implementar una API interna (admin) y una API pública (API Key) basada en el modelo de datos.
- Reemplazar los mocks del frontend por llamadas a la API y crear categorias, noticias, usuarios de prueba.
- Mantener el UI actual y respetar reglas del proyecto (sin modales críticos, sin server actions, RHF + Zustand).

## Fases

### 1) Fundaciones técnicas

- Configurar `PrismaClient` en `lib/db.ts` (singleton).
- Crear helpers de auth:
  - Admin: sesión (email/Google).
  - API pública: validación de `x-api-key` y `ApiKey.status`.
- Crear validadores Zod para payloads (Article, Media, SEO, Breaking).

### 2) API Admin (privada)

Endpoints mínimos:

- `POST /api/admin/articles` (crear)
- `PATCH /api/admin/articles/:id` (editar)
- `DELETE /api/admin/articles/:id` (eliminar)
- `POST /api/admin/breaking` (body: 5 IDs)
- `POST /api/admin/featured` (body: heroId + 4 IDs)
- `POST /api/admin/media` (subida + metadata)
- `GET /api/admin/stats?from&to`

Reglas:

- Solo admin puede acceder.
- En create/edit validar: isHero único, featured max 4.
- Galería max 5 imágenes (ArticleMedia).
- SEO completo (OG/Twitter/WhatsApp previews).

### 3) API Pública (con API Key)

Endpoints mínimos:

- `GET /api/public/news`
- `GET /api/public/news/:slug`
- `GET /api/public/categories`
- `GET /api/public/breaking`

Reglas:

- Validar API Key activa en header.
- Sin search (solo listados por categoría o recientes).
- Respuestas con campos públicos (sin data admin).

### 4) Frontend: migración a API

Reemplazar mock-data:

- Home: `/api/public/news` + `/api/public/breaking`
- Listado news: `/api/public/news`
- Categorías: `/api/public/news?category=...`
- Detalle news: `/api/public/news/:slug`

Admin:

- CRUD de noticias consume `/api/admin/*`
- Estadísticas consume `/api/admin/stats`
- Usuarios (si se agrega endpoint admin users)

Estado:

- Crear store Zustand para `news`, `breaking`, `categories`.
- RHF para formularios de create/edit.

### 5) QA y hardening

- Validar límites (hero único, featured máx 4, galería máx 5).
- Verificar SEO y OG/Twitter (previews).
- Chequear rendimiento en rutas públicas (cacheable).

## Entregables

- API completa (admin + pública).
- Frontend consumiendo API (sin mocks).
- Validaciones con Zod.
- Documentación de endpoints y payloads.
