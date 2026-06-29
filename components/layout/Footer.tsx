import Link from 'next/link';
import Image from 'next/image';
import { NewsletterSignup } from '@/components/shared/NewsletterSignup';

export function Footer() {
  return (
    <footer className="bg-background-secondary border-t border-gray-800 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="space-y-4">
            <Image
              src="/images/Duo_logo_sin Fondo-Photoroom.png"
              alt="Duo Noticias"
              width={200}
              height={60}
              className="h-10 w-auto"
            />
            <p className="text-sm text-text-secondary">
              Información clara, contexto y análisis para tu día.
            </p>
            <div className="text-xs text-text-tertiary space-y-1">
              <p>Redacción Duo Noticias</p>
              <p>contacto@duonoticias.com</p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-text-primary">Secciones</h4>
            <div className="grid grid-cols-2 gap-2 text-sm text-text-secondary">
              <Link href="/news/category/politics" className="hover:text-text-primary">
                Política
              </Link>
              <Link href="/news/category/world" className="hover:text-text-primary">
                Mundo
              </Link>
              <Link href="/news/category/business" className="hover:text-text-primary">
                Negocios
              </Link>
              <Link href="/news/category/technology" className="hover:text-text-primary">
                Tecnología
              </Link>
              <Link href="/news/category/sports" className="hover:text-text-primary">
                Deportes
              </Link>
              <Link href="/news/category/entertainment" className="hover:text-text-primary">
                Entretenimiento
              </Link>
              <Link href="/news/category/health" className="hover:text-text-primary">
                Salud
              </Link>
            </div>
          </div>

          <NewsletterSignup compact />
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="container mx-auto px-4 py-6 text-center text-text-tertiary text-xs">
          &copy; 2026 Duo Noticias. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
}
