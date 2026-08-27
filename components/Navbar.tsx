"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

const navLinks = [
  { label: "Quiénes somos", href: "/categories" },
  { label: "Entrevista", href: "/entrevista" },
  { label: "A fondo", href: "/a-fondo" },
  { label: "Andalucía TRADE informa", href: "/andalucia-trade-informa" },
  { label: "Tu proyecto cuenta", href: "/tu-proyecto-cuenta" },
  { label: "En femenino", href: "/en-femenino" },
  { label: "Streaming", href: "/streaming" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  // useRouter (y no un <form action> plano) para que la navegación respete el
  // basePath /impulsa cuando la web se sirve bajo esa subruta. Se lee el valor
  // directamente del input del formulario (no de estado controlado).
  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("q") as HTMLInputElement | null;
    const q = (input?.value ?? "").trim();
    if (!q) return;
    setMenuOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-[1512px] mx-auto px-6 h-[68px] flex items-center justify-between gap-3 lg:gap-8">
        <Link href="/" className="shrink-0 min-w-0">
          <Image
            src="/header-logos.webp"
            alt="Andalucía TRADE — Junta de Andalucía, Consejería de Universidad, Industria, Energía e Innovación"
            width={1702}
            height={261}
            className="h-8 sm:h-9 lg:h-12 w-auto"
            priority
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-5 flex-1 justify-center">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-primary font-nimbus text-[13px] font-[400] whitespace-nowrap hover:text-green transition-colors duration-200"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Search (desktop) */}
        <form
          onSubmit={handleSearch}
          className="hidden lg:flex items-center border border-gray-200 rounded-full px-3 h-[36px] gap-2 min-w-[160px] focus-within:border-green transition-colors duration-200"
        >
          <button type="submit" aria-label="Buscar" className="shrink-0 flex items-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#001E78" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
          </button>
          <input
            type="text"
            name="q"
            placeholder="Buscar"
            aria-label="Buscar en la revista"
            className="bg-transparent text-[13px] text-primary placeholder:text-primary focus:outline-none w-full"
          />
        </form>

        {/* Mobile burger */}
        <button
          className="lg:hidden text-primary"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Open menu"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen
              ? <path d="M18 6L6 18M6 6l12 12" />
              : <path d="M3 12h18M3 6h18M3 18h18" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-200 px-6 py-4 flex flex-col gap-4">
          {/* Search (móvil) */}
          <form
            onSubmit={handleSearch}
            className="flex items-center border border-gray-200 rounded-full px-3 h-[40px] gap-2 focus-within:border-green transition-colors duration-200"
          >
            <button type="submit" aria-label="Buscar" className="shrink-0 flex items-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#001E78" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
              </svg>
            </button>
            <input
              type="text"
              name="q"
              placeholder="Buscar"
              aria-label="Buscar en la revista"
              className="bg-transparent text-[14px] text-primary placeholder:text-primary focus:outline-none w-full"
            />
          </form>
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-primary font-nimbus text-[14px] font-[400] py-1 border-b border-gray-100"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
