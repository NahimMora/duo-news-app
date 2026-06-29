'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import Link from 'next/link';
import { NewsCategory, NEWS_CATEGORY_LABELS } from '@/lib/types';
import { getAdminApiKey, getBaseUrl } from '@/lib/api';

export default function NewArticlePage() {
  const router = useRouter();
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    tag: '',
    description: '',
    content: '',
    imageUrl: '',
    category: 'technology' as NewsCategory,
    authorId: '',
    isBreaking: false,
    isHero: false,
    isFeatured: false,
    isActive: true,
  });

  const categories: NewsCategory[] = [
    'politics',
    'sports',
    'technology',
    'entertainment',
    'world',
    'business',
    'health',
  ];

  const slugify = (value: string) =>
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

  const formatApiError = (payload: any) => {
    if (!payload) return 'No se pudo crear';
    if (typeof payload.error === 'string') return payload.error;
    if (payload.error?.formErrors?.length) {
      return payload.error.formErrors.join(', ');
    }
    if (payload.error?.fieldErrors) {
      const messages = Object.values(payload.error.fieldErrors)
        .flat()
        .filter(Boolean);
      if (messages.length) return messages.join(', ');
    }
    if (typeof payload.message === 'string') return payload.message;
    return 'No se pudo crear';
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const resolvedSlug =
        formData.slug.trim().length > 0 ? formData.slug.trim() : slugify(formData.title);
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

      const res = await fetch(`${getBaseUrl()}/api/admin/articles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': getAdminApiKey(),
        },
        body: JSON.stringify({
          title: formData.title,
          slug: resolvedSlug,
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
          publishedAt: new Date().toISOString(),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        alert(`Error: ${formatApiError(err)}`);
        return;
      }

      alert('¡Artículo creado con éxito!');
      router.push('/admin/news');
    } catch (error) {
      console.error(error);
      alert('Error al crear el artículo');
    }
  }

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("alt", formData.title || "Duo Noticias");

      const res = await fetch(`${getBaseUrl()}/api/admin/media/upload`, {
        method: "POST",
        headers: { "x-admin-key": getAdminApiKey() },
        body,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        alert(`Error: ${formatApiError(err)}`);
        return;
      }

      const data = await res.json();
      setFormData({ ...formData, imageUrl: data.data?.url ?? "" });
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
          <h1 className="text-3xl font-heading font-bold text-text-primary">
            Crear nuevo artículo
          </h1>
          <p className="text-text-secondary mt-1">
            Completa los datos para publicar un nuevo artículo
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Content Card */}
        <Card className="bg-background-secondary border-gray-800">
          <CardHeader>
            <CardTitle className="text-text-primary">Detalles del artículo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-text-primary">
                Título *
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  const nextSlug = isSlugEdited ? formData.slug : slugify(nextTitle);
                  setFormData({ ...formData, title: nextTitle, slug: nextSlug });
                }}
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
                onChange={(e) => {
                  setIsSlugEdited(true);
                  setFormData({ ...formData, slug: e.target.value });
                }}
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
                Se muestra como un cartelito encima del título. Máximo 80 caracteres.
              </p>
            </div>

            {/* Description */}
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

            {/* Content */}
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

            {/* Image URL */}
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

            {/* Row: Category and Author */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Category */}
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

              {/* Author */}
              <div className="space-y-2">
                <Label htmlFor="authorId" className="text-text-primary">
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

            {/* Checkboxes */}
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

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          <Button
            type="submit"
            className="bg-accent-red hover:bg-accent-redDark text-white px-6"
          >
            <Save className="w-4 h-4 mr-2" />
            Publicar artículo
          </Button>
          <Button
            type="button"
            variant="outline"
            className="border-gray-700 text-text-primary"
          >
            Guardar borrador
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="text-text-secondary"
          >
            <Eye className="w-4 h-4 mr-2" />
            Vista previa
          </Button>
        </div>
      </form>
    </div>
  );
}
