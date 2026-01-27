export type NewsCategory =
  | 'politics'
  | 'sports'
  | 'technology'
  | 'entertainment'
  | 'world'
  | 'business'
  | 'health';

export interface NewsArticle {
  id: string;
  title: string;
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
