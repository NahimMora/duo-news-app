# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TO.NEWS is a news publishing and distribution system built with Next.js 14, TypeScript, and Tailwind CSS 4.x. **Phase 1 (current)** implements a complete frontend UI with mock data. Phase 2 (future) will add PostgreSQL, Prisma, authentication, and CMS functionality.

## Essential Commands

```bash
# Development
npm run dev              # Start dev server on http://localhost:3000 (Turbopack enabled)

# Production
npm run build           # Build for production (must succeed before deployment)
npm start               # Run production server

# Type Checking
npx tsc --noEmit        # Verify TypeScript types without emitting files
```

## Architecture

### Data Flow (Phase 1)
All data originates from `lib/mock-data.ts` and flows unidirectionally:
1. `app/layout.tsx` imports `menuItems` and `breakingNews` → passed to layout components
2. `app/page.tsx` imports `mockNews` → filters for featured/sidebar/trending → passed to home components
3. Components are pure presentational - they receive typed props and render UI

**Key architectural decision**: No state management library needed in Phase 1. All data is static and prop-drilled. When adding backend (Phase 2), consider React Server Components for data fetching.

### Layout Architecture
The root layout (`app/layout.tsx`) establishes a **permanent structure** that wraps all pages:
- Always-visible sticky header with navigation
- Breaking news ticker below header
- Main content area (`{children}`)
- Footer

This means any new page automatically inherits the header/ticker/footer. Don't recreate these in individual pages.

### Component Organization Philosophy
- `components/layout/` - Application-wide components (Header, Footer, BreakingNewsBar)
- `components/home/` - Page-specific components for the homepage
- `components/shared/` - Reusable components across multiple pages (CategoryBadge, Timestamp)
- `components/ui/` - shadcn/ui primitives (Button, Card, Badge, DropdownMenu)

When adding new pages (e.g., article detail), create `components/article/` for page-specific components.

## Styling System

### Tailwind CSS 4.x Configuration
**Critical**: This project uses Tailwind CSS 4.x, which has breaking changes from v3:
- Use `@import "tailwindcss";` instead of `@tailwind` directives
- Configuration is in CSS using `@theme {}` blocks, not `tailwind.config.ts`
- PostCSS requires `@tailwindcss/postcss` plugin

### Color System
Colors are defined in `app/globals.css` using CSS variables:
- Custom colors: `--color-background-primary`, `--color-accent-red`, etc.
- shadcn/ui colors: `--background`, `--foreground`, `--primary`, etc. (HSL format)

To modify design system colors, edit `@theme {}` block in `globals.css`, NOT a config file.

### Typography
Fonts are loaded via `next/font/google` in `app/layout.tsx`:
- `--font-inter` (body text) - applied via `font-sans`
- `--font-montserrat` (headings) - applied via `font-heading` utility class

Use `.font-heading` class for headlines, NOT `font-montserrat` directly.

### Custom Utilities
Defined in `globals.css`:
- `.text-truncate-2` / `.text-truncate-3` - Multi-line text truncation
- `.gradient-overlay` - Adds dark gradient overlay to images (used in HeroSection)
- `.card-hover` - Hover effect for news cards (scale + shadow)
- `.animate-marquee` - Infinite scrolling animation for BreakingNewsBar

## TypeScript Types

### Core Data Model
The `NewsArticle` interface (`lib/types.ts`) is the foundation:
```typescript
interface NewsArticle {
  id: string;
  title: string;
  description: string;
  content?: string;          // Optional - not used in Phase 1
  imageUrl: string;
  category: NewsCategory;    // Union type with 7 values
  timestamp: Date;
  author?: string;
  isBreaking?: boolean;      // For breaking news ticker
  isFeatured?: boolean;      // For hero section
}
```

**Design constraint**: `NewsCategory` is a union type, not an enum. When adding categories, update the type in `lib/types.ts` AND the color mapping in `components/shared/CategoryBadge.tsx`.

## Image Handling

### Next.js Image Configuration
`next.config.js` allows SVG images from placehold.co with security policies. When adding new image domains:
```javascript
remotePatterns: [
  { protocol: 'https', hostname: 'your-cdn.com' },
]
```

### Image Optimization
All images MUST use `next/image` with:
- `fill` prop for responsive containers (hero, cards)
- `sizes` prop for responsive loading
- `priority` for above-the-fold images (hero only)

**Anti-pattern to avoid**: Never use `<img>` tags directly. Next.js Image provides automatic optimization.

## Responsive Design

### Breakpoints
- Mobile: `< 768px` - Single column, hamburger menu
- Tablet: `768px - 1024px` - Two columns in grids
- Desktop: `> 1024px` - Three columns, full navigation

Grid system in `app/page.tsx`:
```tsx
// Hero + Sidebar: 2/3 split on desktop, stacked on mobile
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  <div className="lg:col-span-2">...</div>  // Hero
  <div>...</div>                            // Sidebar
</div>
```

### Mobile Menu
Header component (`components/layout/Header.tsx`) uses `useState` to toggle mobile menu. This is one of the few client components (`'use client'`) because it needs interactivity.

## Mock Data Management

`lib/mock-data.ts` exports three arrays:
- `mockNews` (15 articles) - Source of truth for all news content
- `breakingNews` (5 strings) - Headlines for ticker
- `menuItems` (4 items with submenus) - Navigation structure

**When adding test articles**: Ensure variety in:
- Categories (use all 7 types)
- Timestamps (spread over hours/days for realistic "X hours ago" display)
- `isFeatured` flag (only one should be true - used for hero)

## Phase 2 Planning Notes

Backend implementation should NOT:
- Modify existing component interfaces - keep props compatible
- Change the layout structure in `app/layout.tsx`
- Remove mock data immediately (keep for fallback/testing)

Backend implementation SHOULD:
- Add `app/api/` routes for data fetching
- Create Prisma schema matching `NewsArticle` interface
- Consider React Server Components to fetch data directly in page components
- Add `app/news/[id]/page.tsx` for article detail pages

## Common Issues

### Build Failures
If build fails with Tailwind errors:
1. Verify `postcss.config.js` uses `'@tailwindcss/postcss'` (not `'tailwindcss'`)
2. Check `globals.css` starts with `@import "tailwindcss";`
3. Ensure no `@apply` uses classes that don't exist

### Image Errors
"dangerouslyAllowSVG" warnings indicate `next.config.js` needs SVG configuration. Already configured for placehold.co.

### Type Errors
If components show type errors after modifying `NewsArticle`:
1. Update `lib/types.ts` first
2. Update `lib/mock-data.ts` to match
3. Let TypeScript errors guide you to components needing updates
