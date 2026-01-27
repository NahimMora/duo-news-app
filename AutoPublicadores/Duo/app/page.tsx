import { HeroSection } from '@/components/home/HeroSection';
import { SidebarNews } from '@/components/home/SidebarNews';
import { TrendingNews } from '@/components/home/TrendingNews';
import { mockNews } from '@/lib/mock-data';

export default function Home() {
  // Filter articles for different sections
  const featuredArticle = mockNews.find((article) => article.isFeatured) || mockNews[0];
  const sidebarArticles = mockNews.filter((article) => !article.isFeatured).slice(0, 4);
  const trendingArticles = mockNews.filter((article) => !article.isFeatured).slice(4, 13);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero + Sidebar Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
        <div className="lg:col-span-2">
          <HeroSection article={featuredArticle} />
        </div>
        <div>
          <SidebarNews articles={sidebarArticles} />
        </div>
      </div>

      {/* Trending News Section */}
      <TrendingNews articles={trendingArticles} />
    </div>
  );
}
