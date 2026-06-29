'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAdminApiKey, getBaseUrl } from '@/lib/api';

export default function DeleteArticlePage() {
  const router = useRouter();
  const params = useParams();
  const articleId = Array.isArray(params?.id) ? params?.id[0] : params?.id;

  const [loading, setLoading] = useState(true);
  const [article, setArticle] = useState<any>(null);

  const handleDelete = () => {
    fetch(`${getBaseUrl()}/api/admin/articles/${articleId}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': getAdminApiKey() },
    })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json();
          alert(`Error: ${err.error ?? 'No se pudo eliminar'}`);
          return;
        }
        alert('¡Artículo eliminado con éxito!');
        router.push('/admin/news');
      })
      .catch(() => {
        alert('Error al eliminar el artículo');
      });
  };

  useEffect(() => {
    if (!articleId) return;
    const fetchArticle = async () => {
      const res = await fetch(`${getBaseUrl()}/api/admin/articles/${articleId}`, {
        headers: { 'x-admin-key': getAdminApiKey() },
      });
      if (res.ok) {
        const data = await res.json();
        setArticle(data.data);
      }
      setLoading(false);
    };
    fetchArticle();
  }, [articleId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-heading font-bold text-text-primary">Cargando...</h1>
        <p className="text-text-secondary">Obteniendo datos del artículo.</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-heading font-bold text-text-primary">
          Artículo no encontrado
        </h1>
        <p className="text-text-secondary">
          No pudimos encontrar este artículo. Puede haber sido eliminado o movido.
        </p>
        <Link href="/admin/news">
          <Button className="bg-accent-red hover:bg-accent-redDark text-white">
            Volver a noticias
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary">
          Eliminar artículo
        </h1>
        <p className="text-text-secondary">
          Esta acción es permanente. Revisa el artículo antes de eliminar.
        </p>
      </div>

      <Card className="bg-background-secondary border-gray-800">
        <CardHeader>
          <CardTitle className="text-text-primary">{article.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative h-48 w-full overflow-hidden rounded-lg border border-gray-800">
            <Image
              src={
                article.coverImage?.url ?? 'https://placehold.co/1200x675/1a1a1a/ffffff?text=Portada'
              }
              alt={article.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </div>
          <p className="text-text-secondary">{article.description}</p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-4">
        <Button onClick={handleDelete} className="bg-accent-red hover:bg-accent-redDark text-white">
          Confirmar eliminación
        </Button>
        <Link href={`/admin/news/${article.id}/edit`}>
          <Button variant="outline" className="border-gray-700 text-text-primary">
            Volver a edición
          </Button>
        </Link>
        <Link href="/admin/news">
          <Button variant="ghost" className="text-text-secondary">
            Cancelar
          </Button>
        </Link>
      </div>
    </div>
  );
}
