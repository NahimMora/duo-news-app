'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { NewsCategory } from '@/lib/types';
import { Timestamp } from '@/components/shared/Timestamp';
import { Plus, Edit, Trash2, Eye, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { getAdminApiKey, getBaseUrl } from '@/lib/api';
import { useEffect } from 'react';

interface AdminArticle {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: NewsCategory;
  isBreaking?: boolean;
  isFeatured?: boolean;
  isHero?: boolean;
  createdAt: string;
  publishedAt?: string;
  author?: { name: string };
}

export default function AdminNewsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [articles, setArticles] = useState<AdminArticle[]>([]);

  useEffect(() => {
    const fetchArticles = async () => {
      const res = await fetch(`${getBaseUrl()}/api/admin/articles`, {
        headers: { 'x-admin-key': getAdminApiKey() },
      });
      if (res.ok) {
        const data = await res.json();
        setArticles(data.data ?? []);
      }
    };
    fetchArticles();
  }, []);

  const filteredNews = articles.filter(
    (article) =>
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.author?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-text-primary mb-2">
            Administrar noticias
          </h1>
          <p className="text-text-secondary">
            Crea, edita y administra todos los artículos
          </p>
        </div>
        <Link href="/admin/news/new">
          <Button className="bg-accent-red hover:bg-accent-redDark text-white">
            <Plus className="w-4 h-4 mr-2" />
            Nuevo artículo
          </Button>
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <Input
            placeholder="Buscar por título, categoría o autor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-background-secondary border-gray-800 text-text-primary"
          />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background-secondary border border-gray-800 rounded-lg p-4">
          <p className="text-text-tertiary text-sm">Artículos totales</p>
          <p className="text-2xl font-bold text-text-primary mt-1">{articles.length}</p>
        </div>
        <div className="bg-background-secondary border border-gray-800 rounded-lg p-4">
          <p className="text-text-tertiary text-sm">Última hora</p>
          <p className="text-2xl font-bold text-text-primary mt-1">
            {articles.filter((a) => a.isBreaking).length}
          </p>
        </div>
        <div className="bg-background-secondary border border-gray-800 rounded-lg p-4">
          <p className="text-text-tertiary text-sm">Destacadas</p>
          <p className="text-2xl font-bold text-text-primary mt-1">
            {articles.filter((a) => a.isFeatured).length}
          </p>
        </div>
        <div className="bg-background-secondary border border-gray-800 rounded-lg p-4">
          <p className="text-text-tertiary text-sm">Resultados filtrados</p>
          <p className="text-2xl font-bold text-text-primary mt-1">{filteredNews.length}</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-background-secondary border border-gray-800 rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-gray-800 hover:bg-background-tertiary">
              <TableHead className="text-text-primary">Título</TableHead>
              <TableHead className="text-text-primary">Categoría</TableHead>
              <TableHead className="text-text-primary">Autor</TableHead>
              <TableHead className="text-text-primary">Fecha</TableHead>
              <TableHead className="text-text-primary">Estado</TableHead>
              <TableHead className="text-text-primary text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredNews.map((article) => (
              <TableRow key={article.id} className="border-gray-800">
                <TableCell className="font-medium text-text-primary max-w-md">
                  <div className="truncate">{article.title}</div>
                  <div className="flex gap-2 mt-1">
                    {article.isBreaking && (
                      <span className="text-xs bg-accent-red/20 text-accent-red px-2 py-0.5 rounded">
                        Última hora
                      </span>
                    )}
                    {article.isFeatured && (
                      <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">
                        Destacada
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <CategoryBadge category={article.category} />
                </TableCell>
                <TableCell className="text-text-secondary">
                  {article.author?.name || 'N/D'}
                </TableCell>
                <TableCell className="text-text-secondary">
                  <Timestamp
                    date={new Date(article.publishedAt ?? article.createdAt)}
                  />
                </TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-sm">
                    Publicada
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link href={`/news/${article.slug ?? article.id}`} target="_blank">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-text-secondary hover:text-text-primary"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Link href={`/admin/news/${article.id}/edit`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-blue-400 hover:text-blue-300"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Link href={`/admin/news/${article.id}/delete`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-accent-red hover:text-accent-redDark"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
