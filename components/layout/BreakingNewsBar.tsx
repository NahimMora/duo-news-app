'use client';

interface BreakingNewsBarProps {
  items: string[];
  speed?: number;
}

export function BreakingNewsBar({ items, speed = 30 }: BreakingNewsBarProps) {
  const combinedText = items.join(' • ');

  return (
    <div className="bg-accent-red overflow-hidden relative">
      <div className="flex items-center h-10">
        <div className="flex-shrink-0 bg-accent-redDark px-4 h-full flex items-center">
          <span className="text-white font-bold text-sm uppercase tracking-wider">
            BREAKING NEWS
          </span>
        </div>
        <div className="flex-1 overflow-hidden relative">
          <div className="flex animate-marquee whitespace-nowrap">
            <span className="text-white text-sm px-4 inline-block">
              {combinedText} • {combinedText}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
