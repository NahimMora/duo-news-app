# data-model.md

Guía de configuración del modelo de datos, reglas y endpoints para TO.NEWS.

## Modelo final (con reglas definidas)

### User
- id (uuid)
- name
- email (unique)
- role: `admin | viewer`
- status: `active | inactive`
- avatarUrl?
- createdAt
- lastLogin?

### Article
- id (uuid)
- title
- slug (unique)
- description
- content
- category (enum fija)
- isActive (bool) — visible o no
- isBreaking (bool)
- isHero (bool) — solo 1 true
- isFeatured (bool) — max 4 true
- authorId (FK User)
- coverImageId (FK Media)
- publishedAt
- createdAt
- updatedAt

### Media
- id (uuid)
- url
- alt
- width
- height
- size
- createdAt

### ArticleMedia (galería)
- articleId
- mediaId
- order
- constraint: max 5 por artículo

### Comment
- id
- articleId
- userId (FK User) — requiere registro
- content
- isAnonymous (bool) — si true, público no ve autor
- createdAt
- isActive (bool) — se publica directo (true)

### BreakingNewsConfig
- id (singleton)
- articleIds (array de 5)
- updatedAt

### SEO (completo + previews rápidos)
- articleId
- metaTitle
- metaDescription
- canonicalUrl
- robots (index/follow/noindex/nofollow)
- ogTitle
- ogDescription
- ogType (article)
- ogSiteName
- ogLocale (es_ES)
- ogImageId
- ogImageAlt
- ogImageWidth
- ogImageHeight
- ogImageType (image/jpeg, image/webp)
- twitterCard (summary_large_image)
- twitterTitle
- twitterDescription
- twitterImageId
- twitterSite?
- twitterCreator?
- publishedTime
- modifiedTime
- keywords (string o array)

### StatsDaily (histórico diario)
- id
- date (YYYY-MM-DD)
- articleId?
- views
- ctr

### ApiKey
- id
- name
- token (unique)
- status
- createdAt
- lastUsedAt?

## Reglas clave
- Roles: solo `admin` y `viewer`.
- Admin puede todo, viewer solo lectura.
- Comments: requieren usuario registrado, pero pueden ser anónimos al público.
- Galería: máximo 5 imágenes.
- API pública con API Key (sin rate limit).
- SEO completo por artículo + previews rápidos para WhatsApp.
- Sin tags, sin workflow, sin moderación, sin programación.

## Endpoints sugeridos (mínimo)

### Admin (auth)
- POST `/api/admin/articles`
- PATCH `/api/admin/articles/:id`
- DELETE `/api/admin/articles/:id`
- POST `/api/admin/breaking` (body: 5 ids)
- POST `/api/admin/featured` (body: heroId + 4 ids)
- POST `/api/admin/media` (subida)
- GET `/api/admin/stats?from&to`

### Pública (API Key)
- GET `/api/public/news`
- GET `/api/public/news/:slug`
- GET `/api/public/categories`
- GET `/api/public/breaking`

## Preferencias de implementación
- No usar modales para crear/modificar datos; usar páginas dedicadas.
- No usar Server Actions.
- Formularios con React Hook Form.
- Estado global con Zustand.
