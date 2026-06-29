'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save, Eye, Trash2 } from 'lucide-react';
import { NewsCategory, NEWS_CATEGORY_LABELS } from '@/lib/types';
import { getAdminApiKey, getBaseUrl } from '@/lib/api';

const categories: NewsCategory[] = [
  'politics',
  'sports',
  'technology',
  'entertainment',
  'world',
  'business',
  'health',
];

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const articleId = Array.isArray(params?.id) ? params?.id[0] : params?.id;

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    tag: '',
    description: '',
    content:
      'Introducción:\n\n' +
      'Sección 1: Agrega más contexto sobre la historia y su origen.\n\n' +
      'Sección 2: Incorpora citas, datos o hitos clave para enriquecer el relato.\n\n' +
      'Conclusión: Resume el impacto y qué debe seguir el lector.',
    imageUrl: '',
    category: 'technology' as NewsCategory,
    authorId: '',
    isBreaking: false,
    isHero: false,
    isFeatured: false,
    isActive: true,
  });

  useEffect(() => {
    const fetchArticle = async () => {
      if (!articleId) return;
      const res = await fetch(`${getBaseUrl()}/api/admin/articles/${articleId}`, {
        headers: { 'x-admin-key': getAdminApiKey() },
      });
      if (!res.ok) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const data = await res.json();
      const article = data.data;
      setFormData({
        title: article.title ?? '',
        slug: article.slug ?? '',
        tag: article.tag ?? '',
        description: article.description ?? '',
        content:
          article.content ??
          `Introducción: ${article.description ?? ''}\n\n` +
          'Sección 1: Agrega más contexto sobre la historia y su origen.\n\n' +
          'Sección 2: Incorpora citas, datos o hitos clave para enriquecer el relato.\n\n' +
          'Conclusión: Resume el impacto y qué debe seguir el lector.',
        imageUrl: article.coverImage?.url ?? '',
        category: (article.category ?? 'technology') as NewsCategory,
        authorId: article.authorId ?? '',
        isBreaking: article.isBreaking ?? false,
        isHero: article.isHero ?? false,
        isFeatured: article.isFeatured ?? false,
        isActive: article.isActive ?? true,
      });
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

  if (notFound) {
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      let coverImageId: string | undefined = undefined;
      if (formData.imageUrl) {
        const mediaRes = await fetch(`${getBaseUrl()}/api/admin/media`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-key': getAdminApiKey(),
          },
          body: JSON.stringify({ url: formData.imageUrl, alt: formData.title }),
        });
        if (mediaRes.ok) {
          const media = await mediaRes.json();
          coverImageId = media.data?.id;
        }
      }

      const res = await fetch(`${getBaseUrl()}/api/admin/articles/${articleId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': getAdminApiKey(),
        },
        body: JSON.stringify({
          title: formData.title,
          slug: formData.slug,
          tag: formData.tag || undefined,
          description: formData.description,
          content: formData.content,
          category: formData.category,
          isBreaking: formData.isBreaking,
          isHero: formData.isHero,
          isFeatured: formData.isFeatured,
          isActive: formData.isActive,
          authorId: formData.authorId,
          coverImageId,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(`Error: ${err.error ?? 'No se pudo actualizar'}`);
        return;
      }

      alert('¡Artículo actualizado con éxito!');
      router.push('/admin/news');
    } catch (error) {
      console.error(error);
      alert('Error al actualizar el artículo');
    }
  }

  async function handleDelete() {
    try {
      const res = await fetch(`${getBaseUrl()}/api/admin/articles/${articleId}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': getAdminApiKey() },
      });
      if (!res.ok) {
        const err = await res.json();
        alert(`Error: ${err.error ?? 'No se pudo eliminar'}`);
        return;
      }
      alert('¡Artículo eliminado con éxito!');
      router.push('/admin/news');
    } catch (error) {
      console.error(error);
      alert('Error al eliminar el artículo');
    }
  }

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('alt', formData.title || 'Duo Noticias');

      const res = await fetch(`${getBaseUrl()}/api/admin/media/upload`, {
        method: 'POST',
        headers: { 'x-admin-key': getAdminApiKey() },
        body,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        alert(`Error: ${err?.error ?? 'No se pudo subir la imagen'}`);
        return;
      }

      const data = await res.json();
      setFormData({ ...formData, imageUrl: data.data?.url ?? '' });
    } finally {
      setUploading(false);
    }
  };


  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/news">
          <Button variant="ghost" size="sm" className="text-text-secondary">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
        </Link>
        <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary">Editar artículo</h1>
        <p className="text-text-secondary mt-1">Actualiza los detalles y vuelve a publicar</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="bg-background-secondary border-gray-800">
          <CardHeader>
            <CardTitle className="text-text-primary">Detalles del artículo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-text-primary">
                Título *
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Escribe el título del artículo..."
                required
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug" className="text-text-primary">
                Slug *
              </Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="ej: mi-noticia-importante"
                required
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tag" className="text-text-primary">
                Etiqueta (kicker)
              </Label>
              <Input
                id="tag"
                value={formData.tag}
                onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                placeholder="Ej: Último momento, Exclusivo, Insólito"
                maxLength={80}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
              <p className="text-xs text-text-tertiary">
                Se muestra como un cartelito encima del t?tulo. M?ximo 80 caracteres.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-text-primary">
                Descripción *
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Escribe una descripción breve..."
                required
                rows={3}
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content" className="text-text-primary">
                Contenido completo *
              </Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Escribe el contenido completo del artículo..."
                required
                rows={12}
                className="bg-background-tertiary border-gray-700 text-text-primary font-mono text-sm"
              />
              <p className="text-xs text-text-tertiary">
                Admite HTML. Usa &lt;p&gt;, &lt;h2&gt;, etc.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="imageUrl" className="text-text-primary">
                URL de imagen (opcional)
              </Label>
              <Input
                id="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                placeholder="https://example.com/imagen.jpg (opcional)"
                className="bg-background-tertiary border-gray-700 text-text-primary"
              />
              <div className="flex items-center gap-3">
                <Input
                  id="imageFile"
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  className="bg-background-tertiary border-gray-700 text-text-primary"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file);
                  }}
                />
                {uploading && (
                  <span className="text-xs text-text-tertiary">Subiendo...</span>
                )}
              </div>
              {formData.imageUrl && (
                <div className="mt-2 rounded-lg overflow-hidden border border-gray-700">
                  <div className="relative h-48 w-full">
                    <Image
                      src={formData.imageUrl}
                      alt="Vista previa"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 768px"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="category" className="text-text-primary">
                Categoría *
                </Label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value as NewsCategory })
                  }
                  required
                  className="w-full h-10 px-3 py-2 rounded-md border border-gray-700 bg-background-tertiary text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-red"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {NEWS_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="author" className="text-text-primary">
                  Autor (ID)
                </Label>
                <Input
                  id="authorId"
                  value={formData.authorId}
                  onChange={(e) => setFormData({ ...formData, authorId: e.target.value })}
                  placeholder="ID del autor..."
                  className="bg-background-tertiary border-gray-700 text-text-primary"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-700">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-700 bg-background-tertiary text-accent-red focus:ring-accent-red"
                />
                <Label htmlFor="isActive" className="text-text-primary cursor-pointer">
                  Visible al público
                </Label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isBreaking"
                  checked={formData.isBreaking}
                  onChange={(e) => setFormData({ ...formData, isBreaking: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-700 bg-background-tertiary text-accent-red focus:ring-accent-red"
                />
                <Label htmlFor="isBreaking" className="text-text-primary cursor-pointer">
                  Marcar como última hora
                </Label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isHero"
                  checked={formData.isHero}
                  onChange={(e) => setFormData({ ...formData, isHero: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-700 bg-background-tertiary text-accent-red focus:ring-accent-red"
                />
                <Label htmlFor="isHero" className="text-text-primary cursor-pointer">
                  Marcar como hero
                </Label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isFeatured"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-700 bg-background-tertiary text-accent-red focus:ring-accent-red"
                />
                <Label htmlFor="isFeatured" className="text-text-primary cursor-pointer">
                  Marcar como destacada
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-4">
          <Button
            type="submit"
            className="bg-accent-red hover:bg-accent-redDark text-white px-6"
          >
            <Save className="w-4 h-4 mr-2" />
            Actualizar artículo
          </Button>
          <Button type="button" variant="outline" className="border-gray-700 text-text-primary">
            Guardar borrador
          </Button>
          <Link href={`/news/${articleId}`} target="_blank">
            <Button type="button" variant="ghost" className="text-text-secondary">
              <Eye className="w-4 h-4 mr-2" />
              Vista previa
            </Button>
          </Link>
          <Button
            type="button"
            variant="ghost"
            className="text-accent-red hover:text-accent-redDark"
            onClick={handleDelete}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Eliminar
          </Button>
        </div>
      </form>
    </div>
  );
}
