import Image from "next/image";
import Link from "next/link";
import { NEWS_CATEGORY_LABELS, NewsArticle } from "@/lib/types";
import { CategoryBadge } from "@/components/shared/CategoryBadge";
import { Timestamp } from "@/components/shared/Timestamp";
import { TagBadge } from "@/components/shared/TagBadge";

interface HeroSectionProps {
  article: NewsArticle;
}

export function HeroSection({ article }: HeroSectionProps) {
  const categoryLabel =
    NEWS_CATEGORY_LABELS[article.category] ?? article.category;
  const showTag =
    article.tag &&
    article.tag.trim().length > 0 &&
    article.tag.toLowerCase() !== categoryLabel.toLowerCase();

  return (
    <Link href={`/news/${article.slug ?? article.id}`}>
      <div className="relative w-full aspect-[4/3] sm:aspect-video lg:aspect-auto lg:h-full overflow-hidden rounded-lg gradient-overlay group cursor-pointer border border-[#7039b3]/30 ring-1 ring-[#7039b3]/25 shadow-[0_18px_40px_-24px_rgba(112,57,179,0.35)]">
        <Image
          src={article.imageUrl}
          alt={article.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 60vw"
        />
        <div className="absolute inset-0 z-10 flex flex-col justify-end p-3 sm:p-4 md:p-6">
          <div className="max-w-[560px] space-y-2 sm:space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs">
              {showTag && (
                <TagBadge tag={article.tag!} size="sm" tone="light" />
              )}
              <CategoryBadge category={article.category} size="sm" />
              <span className="text-white/40">•</span>
              <Timestamp
                date={article.timestamp}
                className="text-[11px] sm:text-xs text-white/70"
              />
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl text-white font-heading leading-snug">
              {article.title}
            </h1>
            <div className="h-px w-10 bg-[#7039b3]/70" />
            {article.description?.trim() && (
              <p className="text-xs sm:text-sm text-white/75 text-truncate-2 sm:text-truncate-3">
                {article.description}
              </p>
            )}
            {article.author && (
              <p className="text-[11px] sm:text-xs text-white/60">Por {article.author}</p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
