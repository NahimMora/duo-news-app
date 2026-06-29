# TO.NEWS - Sistema de Publicación de Noticias

Sistema de publicación y distribución de contenidos periodísticos moderno construido con Next.js 14, TypeScript y Tailwind CSS.

## Stack Tecnológico

- **Framework:** Next.js 14 (App Router)
- **Lenguaje:** TypeScript
- **Estilos:** Tailwind CSS 4.x
- **UI Components:** shadcn/ui (customizado)
- **Iconos:** Lucide React
- **Fuentes:** Inter (body), Montserrat (headings)

## Características Implementadas (Fase 1 - UI Frontend)

### Componentes de Layout
- **Header**: Navegación principal con logo TO.NEWS, menú con dropdowns
- **BreakingNewsBar**: Ticker animado de noticias de última hora
- **Footer**: Pie de página simple

### Componentes de Página Principal
- **HeroSection**: Sección destacada con imagen grande y overlay de gradiente
- **SidebarNews**: Lista vertical de noticias secundarias
- **TrendingNews**: Grid de noticias trending (3 columnas en desktop)
- **NewsCard**: Tarjeta de noticia reutilizable con hover effects

### Componentes Compartidos
- **CategoryBadge**: Badge de categoría con colores específicos por tipo
- **Timestamp**: Formato de fecha relativo (ej: "2 hours ago")

### Sistema de Diseño
- **Dark Theme**: Fondo oscuro (#0a0a0a) con texto claro
- **Colores de Categorías**:
  - Politics: Azul
  - Sports: Verde
  - Technology: Morado
  - Entertainment: Rosa
  - World: Naranja
  - Business: Amarillo
  - Health: Rojo
- **Breaking News**: Barra roja (#dc2626) con animación marquee
- **Hover Effects**: Escala y sombra en tarjetas
- **Responsive**: Mobile-first, breakpoints optimizados

## Estructura del Proyecto

```
Duo/
├── app/
│   ├── layout.tsx          # Root layout con Header + BreakingNews
│   ├── page.tsx            # Página principal
│   └── globals.css         # Estilos globales y custom utilities
├── components/
│   ├── layout/
│   │   ├── Header.tsx      # Navegación principal
│   │   ├── BreakingNewsBar.tsx
│   │   └── Footer.tsx
│   ├── home/
│   │   ├── HeroSection.tsx
│   │   ├── SidebarNews.tsx
│   │   ├── TrendingNews.tsx
│   │   └── NewsCard.tsx
│   ├── shared/
│   │   ├── CategoryBadge.tsx
│   │   └── Timestamp.tsx
│   └── ui/                 # Componentes shadcn/ui
├── lib/
│   ├── types.ts           # Tipos TypeScript
│   ├── utils.ts           # Utilidades (cn, formatRelativeTime)
│   └── mock-data.ts       # Datos de prueba (15 artículos)
└── public/
    └── images/            # Imágenes (actualmente placeholders)
```

## Instalación y Uso

### Requisitos
- Node.js 18+
- npm

### Comandos

```bash
# Instalar dependencias
npm install

# Desarrollo
npm run dev
# Abre http://localhost:3000

# Build de producción
npm run build

# Iniciar servidor de producción
npm start

# Verificar tipos TypeScript
npx tsc --noEmit
```

## Datos Mock

El archivo `lib/mock-data.ts` contiene:
- **15 artículos de noticias** con variedad de categorías
- **5 headlines de breaking news** para el ticker
- **Estructura de menú** con items y submenús

Todos los artículos tienen:
- Título, descripción, categoría, timestamp
- URLs de imágenes placeholder de placehold.co
- Flags opcionales: `isFeatured`, `isBreaking`

## Próximos Pasos (Fase 2 - Backend)

Los siguientes items están **fuera de scope** de la Fase 1 actual:

- Base de datos PostgreSQL + Prisma ORM
- API routes para CRUD de artículos
- Sistema de autenticación
- CMS para gestión de contenidos
- Búsqueda y filtros avanzados
- Sistema de comentarios
- Analytics y tracking
- SEO avanzado (OpenGraph, JSON-LD)

## Configuración Personalizada

### Colores
Los colores se definen en `app/globals.css` usando variables CSS:

```css
--color-background-primary: #0a0a0a;
--color-background-secondary: #1a1a1a;
--color-accent-red: #dc2626;
--color-text-primary: #ffffff;
```

### Fuentes
Las fuentes se cargan en `app/layout.tsx` usando `next/font/google`:

```typescript
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat' });
```

## Responsive Breakpoints

- **Mobile**: < 768px (1 columna)
- **Tablet**: 768px - 1024px (2 columnas)
- **Desktop**: > 1024px (3 columnas)
- **Container max-width**: 1440px

## Notas Técnicas

- Utiliza **Tailwind CSS 4.x** con sintaxis `@import "tailwindcss"`
- Todas las imágenes usan **Next.js Image** para optimización
- Componentes marcados con `'use client'` donde se necesita interactividad
- TypeScript estricto habilitado
- ESLint configurado con `next/core-web-vitals`

## Licencia

ISC

---

**Versión**: 1.0.0
**Fase**: 1 (UI Frontend con datos mock)
**Estado**: ✅ Completado
