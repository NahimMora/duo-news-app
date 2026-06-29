'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MenuItem } from '@/lib/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown, Menu, UserCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useMemo, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { ThemeToggle } from '@/components/shared/ThemeToggle';

interface HeaderProps {
  menuItems: MenuItem[];
}

export function Header({ menuItems }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user);
  const isAdmin = session?.user?.role === 'admin';

  const userLinks = useMemo(() => {
    if (!isAuthenticated) {
      return [
        { label: 'Ingresar', href: '/login' },
        { label: 'Registrarse', href: '/register' },
      ];
    }
    return [
      { label: 'Perfil', href: '/profile' },
      ...(isAdmin ? [{ label: 'Panel admin', href: '/admin' }] : []),
      { label: 'Cerrar sesión', href: '/logout' },
    ];
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-gradient-to-r from-[#35184f] via-[#421f66] to-[#35184f] text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 items-center gap-2 h-22 md:h-26">
            <div className="hidden md:flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-white/80">
              Diario digital
            </div>

            <Link href="/" className="flex justify-start md:justify-center items-center">
              <Image
                src="/images/Duo_logo_sin Fondo-Photoroom.png"
                alt="Duo Noticias"
                width={520}
                height={150}
                className="h-24 md:h-28 w-auto"
                priority
              />
            </Link>

            <div className="flex items-center justify-end gap-2">
              <ThemeToggle />

              {mounted ? (
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center justify-center h-9 w-9 rounded-full border border-white/30 bg-white/10 text-white hover:text-white">
                    <UserCircle2 className="w-5 h-5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-background-secondary border-gray-800">
                    {userLinks.map((item) =>
                      item.href === '/logout' ? (
                        <DropdownMenuItem key={item.label}>
                          <button
                            type="button"
                            onClick={() => signOut({ callbackUrl: '/' })}
                            className="w-full text-left text-text-primary hover:text-accent-red cursor-pointer"
                          >
                            {item.label}
                          </button>
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem key={item.label} asChild>
                          <Link
                            href={item.href}
                            className="text-text-primary hover:text-accent-red cursor-pointer"
                          >
                            {item.label}
                          </Link>
                        </DropdownMenuItem>
                      )
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center justify-center h-9 w-9 rounded-full border border-white/30 bg-white/10 text-white">
                  <UserCircle2 className="w-5 h-5" />
                </div>
              )}

              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-white"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <Menu className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-background-secondary/95 border-b border-[#4a2578]/50">
        <div className="h-1 bg-[#4a2578]" />
        <div className="container mx-auto px-4">
          <nav className="hidden md:flex items-center justify-center gap-3 py-3">
            {menuItems.map((item) => (
              <div key={item.label} className="relative">
                {item.submenu ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-text-primary/80 hover:text-accent-red transition-colors">
                      {item.label}
                      <ChevronDown className="w-4 h-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-background-secondary border-gray-800">
                      {item.submenu.map((subItem) => (
                        <DropdownMenuItem key={subItem.label} asChild>
                          <Link
                            href={subItem.href}
                            className="text-text-primary hover:text-accent-red cursor-pointer"
                          >
                            {subItem.label}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link
                    href={item.href}
                    className="text-xs font-semibold uppercase tracking-[0.2em] text-text-primary/80 hover:text-accent-red transition-colors px-3 py-2 rounded hover:bg-background-tertiary/60"
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            ))}
          </nav>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-background-secondary border-b border-gray-800/60">
          <nav className="container mx-auto px-4 py-4 space-y-3">
            {menuItems.map((item) => (
              <div key={item.label} className="space-y-2">
                <Link
                  href={item.href}
                  className="block rounded-md px-3 py-2 text-sm font-semibold text-text-primary hover:text-accent-red hover:bg-background-tertiary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
                {item.submenu && (
                  <div className="ml-3 space-y-2">
                    {item.submenu.map((subItem) => (
                      <Link
                        key={subItem.label}
                        href={subItem.href}
                        className="block rounded-md px-3 py-2 text-sm text-text-secondary hover:text-accent-red hover:bg-background-tertiary transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {subItem.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="pt-4 border-t border-gray-800/60 space-y-2">
              {userLinks.map((item) =>
                item.href === '/logout' ? (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="block w-full text-left rounded-md px-3 py-2 text-sm font-semibold text-text-primary hover:text-accent-red hover:bg-background-tertiary transition-colors"
                  >
                    {item.label}
                  </button>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="block rounded-md px-3 py-2 text-sm font-semibold text-text-primary hover:text-accent-red hover:bg-background-tertiary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                )
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
