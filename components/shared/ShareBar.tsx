'use client';

import { useEffect, useMemo, useState } from 'react';
import { Copy, Facebook, Link2, MessageCircle, Twitter } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ShareBarProps {
  title: string;
  url: string;
  variant?: 'sticky' | 'floating';
  className?: string;
}

export function ShareBar({ title, url, variant = 'sticky', className }: ShareBarProps) {
  const [copied, setCopied] = useState(false);

  const shareLinks = useMemo(() => {
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);
    return {
      whatsapp: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
    };
  }, [title, url]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={cn(
        variant === 'sticky'
          ? 'flex flex-col gap-3'
          : 'flex items-center gap-3 rounded-full bg-background-secondary/90 border border-gray-800 px-4 py-2 shadow-lg',
        className
      )}
    >
      <a
        href={shareLinks.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center h-10 w-10 rounded-full bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/30 transition-colors"
        aria-label="Compartir en WhatsApp"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
      <a
        href={shareLinks.facebook}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-500/15 text-blue-400 hover:bg-blue-500/30 transition-colors"
        aria-label="Compartir en Facebook"
      >
        <Facebook className="h-5 w-5" />
      </a>
      <a
        href={shareLinks.twitter}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center h-10 w-10 rounded-full bg-sky-400/15 text-sky-300 hover:bg-sky-400/30 transition-colors"
        aria-label="Compartir en X"
      >
        <Twitter className="h-5 w-5" />
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="flex items-center justify-center h-10 w-10 rounded-full bg-background-tertiary text-text-primary hover:text-accent-red transition-colors"
        aria-label="Copiar enlace"
      >
        {copied ? <Link2 className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
      </button>
    </div>
  );
}
