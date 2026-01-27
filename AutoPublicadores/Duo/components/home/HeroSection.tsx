import Image from 'next/image';
import Link from 'next/link';
import { NewsArticle } from '@/lib/types';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { Timestamp } from '@/components/shared/Timestamp';

interface HeroSectionProps {
  article: NewsArticle;
}

export function HeroSection({ article }: HeroSectionProps) {
  return (
    <Link href={`/news/${article.id}`}>
      <div className="relative w-full aspect-video overflow-hidden rounded-lg gradient-overlay group cursor-pointer">
        <Image
          src={article.imageUrl}
          alt={article.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 60vw"
        />
        <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 md:p-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <CategoryBadge category={article.category} size="md" />
              <Timestamp date={article.timestamp} className="text-white" />
            </div>
            <h1 className="text-hero text-text-primary font-heading leading-tight">
              {article.title}
            </h1>
            <p className="text-lg text-text-secondary max-w-3xl">
              {article.description}
            </p>
            {article.author && (
              <p className="text-sm text-text-tertiary">By {article.author}</p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
