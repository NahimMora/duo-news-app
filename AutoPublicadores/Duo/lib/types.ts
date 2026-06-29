export type NewsCategory =
  | 'politics'
  | 'sports'
  | 'technology'
  | 'entertainment'
  | 'world'
  | 'business'
  | 'health';

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  politics: 'Política',
  sports: 'Deportes',
  technology: 'Tecnología',
  entertainment: 'Entretenimiento',
  world: 'Mundo',
  business: 'Negocios',
  health: 'Salud',
};

export interface NewsArticle {
  id: string;
  slug?: string;
  title: string;
  tag?: string | null;
  description: string;
  content?: string;
  imageUrl: string;
  category: NewsCategory;
  timestamp: Date;
  author?: string;
  isBreaking?: boolean;
  isFeatured?: boolean;
}

export interface MenuItem {
  label: string;
  href: string;
  submenu?: { label: string; href: string }[];
}

export type MetricCategory = 'market' | 'interest';

export interface MetricItem {
  id: string;
  label: string;
  value: string;
  change?: string | null;
  unit?: string | null;
  category: MetricCategory;
  isActive?: boolean;
  order?: number;
  sourceUrl?: string | null;
  updatedAt?: string;
}

export type AdPlacement = 'header' | 'sidebar' | 'inline' | 'footer';
export type AdProvider = 'custom' | 'google';

export interface AdSlot {
  id: string;
  name: string;
  placement: AdPlacement;
  provider?: AdProvider;
  imageUrl?: string | null;
  linkUrl?: string | null;
  html?: string | null;
  googleSlot?: string | null;
  googleFormat?: string | null;
  googleResponsive?: boolean | null;
  isActive?: boolean;
  order?: number;
  createdAt?: string;
}

export type NewsletterStatus = 'active' | 'unsubscribed';

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string | null;
  status: NewsletterStatus;
  createdAt?: string;
}

export type UserRole = 'admin' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
  lastLogin?: Date;
  status: 'active' | 'inactive';
}

export interface Statistics {
  totalArticles: number;
  publishedToday: number;
  totalViews: number;
  totalUsers: number;
  articlesByCategory: { category: NewsCategory; count: number }[];
  recentActivity: {
    id: string;
    action: string;
    user: string;
    timestamp: Date;
  }[];
}
