# CHATGPT.md

Guía de reglas y preferencias para IA en el repo **DUO Noticias**.

## Resumen del proyecto

- Next.js 14 + TypeScript + Tailwind CSS 4.x.
- Fase 1: UI completa con datos mock; Fase 2: PostgreSQL/Prisma/auth/CMS.

## Arquitectura y datos

- Datos mock en `lib/mock-data.ts` (noticias, usuarios, estadísticas, breaking, menú).
- Layout global en `app/layout.tsx` (Header + BreakingNewsBar + Footer). No recrearlo en páginas.
- Componentes por carpeta:
  - `components/layout/` (Header/Footer/BreakingNewsBar)
  - `components/home/` (homepage)
  - `components/shared/` (CategoryBadge, Timestamp)
  - `components/ui/` (shadcn/ui)

## Estilo y UI

- Tema principal: **morado** con acento `#7039b3` y oscuro `#5b2d90` en `app/globals.css`.
- No usar rojo en UI (evitar clases `red-*`).
- Idioma: **español** en toda la interfaz.
- Categorías visibles en la navbar (sin WATCH/LISTEN/LIVE TV).
- `NEWS_CATEGORY_LABELS` en `lib/types.ts` es la fuente de labels en español.

## Reglas de imágenes

- Siempre `next/image` (nunca `<img>`).
- Usar `fill`, `sizes` adecuados y `priority` solo en hero.

## Páginas clave (actualizaciones)

- **Detalle de noticia**: `app/news/[id]/page.tsx`
  - Imagen **en la columna derecha**, tamaño contenido (no full-width).
  - Contenido y “Vida de esta historia” en el cuerpo principal.
- **Categorías**: `app/news/category/[category]/page.tsx`
  - Página por categoría con `generateStaticParams`.
- **Admin**
  - Acciones importantes **sin modales**: usar páginas dedicadas.
  - Delete news: `app/admin/news/[id]/delete/page.tsx`
  - Delete users: `app/admin/users/[id]/delete/page.tsx`

## Navegación

- `menuItems` en `lib/mock-data.ts` debe listar solo categorías.
- Header usa esos `menuItems`.

## Fechas y formatos

- `Timestamp` usa formato relativo en español.
- `formatRelativeTime` en `lib/utils.ts` está en español.
- Fechas completas en español: `toLocaleDateString('es-ES')`.

## Tailwind CSS 4.x (importante)

- `@import "tailwindcss";` en `app/globals.css`.
- Configuración en CSS con `@theme {}` (no `tailwind.config.ts`).
- PostCSS usa `@tailwindcss/postcss`.

## Notas para cambios futuros

- Mantener `NewsCategory` como union type.
- Si agregas categorías: actualizar `lib/types.ts`, `NEWS_CATEGORY_LABELS`, y badges.
- Al cambiar colores: editar **solo** `app/globals.css`.

## Comandos útiles

```
npm run dev
npm run build
npm start
npx tsc --noEmit
```

## Reglas

- No utilizar modales para crear o modificar datos, sino paginas dedicadas
- No utilizar server actions
- Manejar formularios con React Hook Form
- Manejo de estados con Zustand
