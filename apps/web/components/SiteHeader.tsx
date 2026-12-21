'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

const NAV_ITEMS = [
  { label: 'صفحه اصلی', href: '/' },
  {
    label: 'خرید / فروش / رهن',
    href: '#',
    children: [
      { label: 'خرید ملک', href: '/buy' },
      { label: 'فروش ملک', href: '/sell' },
      { label: 'رهن و اجاره', href: '/rent' },
    ],
  },
  {
    label: 'املاک تجاری و اداری',
    href: '#',
    children: [
      { label: 'املاک تجاری', href: '/commercial' },
      { label: 'املاک اداری', href: '/office' },
    ],
  },
  { label: 'فایل‌های ویژه', href: '/featured' },
  { label: 'مشاوران املاک', href: '/agents' },
  { label: 'وبلاگ', href: '/articles' },
  { label: 'درباره ما', href: '/about' },
  { label: 'تماس با ما', href: '/contact' },
];

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);

  return (
    <header className="sticky top-0 z-50 bg-[var(--brand-dark)]/95 backdrop-blur-md border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-center justify-between h-16 gap-3 overflow-hidden min-w-0">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <span className="relative grid h-10 w-10 place-items-center overflow-hidden border border-[var(--gold)] transition group-hover:border-[var(--gold-light)]">
              <Image src="/images/logo.jpg" alt="املاک شهر ملک" fill sizes="40px" className="object-cover" />
            </span>
            <span className="leading-tight hidden sm:flex flex-col">
              <span className="font-bold text-sm text-[var(--ivory)]">املاک شهر ملک</span>
              <span className="text-[10px] tracking-wide text-[var(--gold)] mt-0.5">فایلینگ تخصصی فروش و رهن و اجاره</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1 text-sm flex-1 justify-center min-w-0 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <div key={item.label} className="relative">
                {item.children ? (
                  <>
                    <button
                      className="px-2 py-1.5 text-[var(--ivory)]/85 hover:text-[var(--gold)] transition text-xs font-medium flex items-center gap-1 whitespace-nowrap relative after:absolute after:right-0 after:bottom-0 after:h-px after:w-0 after:bg-[var(--gold)] after:transition-all hover:after:w-full"
                      onClick={() => setDropdownOpen(dropdownOpen === item.label ? null : item.label)}
                      onMouseEnter={() => setDropdownOpen(item.label)}
                    >
                      {item.label}
                      <svg className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {dropdownOpen === item.label && (
                      <div
                        className="absolute top-full right-0 mt-2 w-48 rounded-lg border border-white/10 bg-[var(--brand-dark)] shadow-2xl py-1 z-50 backdrop-blur-md"
                        onMouseLeave={() => setDropdownOpen(null)}
                      >
                        {item.children.map((c) => (
                          <Link
                            key={c.href}
                            href={c.href}
                            className="block px-4 py-2 text-sm text-[var(--ivory)]/80 hover:bg-white/5 hover:text-[var(--gold)] transition"
                            onClick={() => setDropdownOpen(null)}
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href={item.href}
                    className="px-2 py-1.5 text-[var(--ivory)]/85 hover:text-[var(--gold)] transition text-xs font-medium whitespace-nowrap relative after:absolute after:right-0 after:bottom-0 after:h-px after:w-0 after:bg-[var(--gold)] after:transition-all hover:after:w-full"
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            <a href="tel:09120000000" className="hidden 2xl:inline text-xs text-[var(--gray-light)] hover:text-[var(--gold)] whitespace-nowrap transition">
              ۰۹۱۲۰۰۰۰۰۰۰
            </a>
            <Link href="/login" className="btn btn-ghost text-xs px-3 py-1.5 border border-white/30 text-[var(--ivory)] hover:border-[var(--gold)] hover:text-[var(--gold)] whitespace-nowrap">
              ورود / ثبت‌نام
            </Link>
            <Link href="/request/buy" className="btn btn-gold text-xs px-3 py-1.5 bg-[var(--gold)] text-[var(--brand-dark)] hover:bg-[var(--gold-light)] whitespace-nowrap">
              ثبت درخواست ملک
            </Link>
            <button
              className="lg:hidden p-2 text-[var(--ivory)] hover:text-[var(--gold)] transition"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="منو"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[var(--brand-dark)]/98 backdrop-blur-md">
          <nav className="px-4 py-3 space-y-1 max-h-[70vh] overflow-y-auto">
            {NAV_ITEMS.map((item) => (
              <div key={item.label}>
                {item.children ? (
                  <details className="group">
                    <summary className="px-3 py-2 text-[var(--ivory)]/85 hover:text-[var(--gold)] cursor-pointer list-none flex items-center justify-between text-sm transition">
                      {item.label}
                      <svg className="h-3 w-3 transition group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </summary>
                    <div className="pr-4 space-y-1 mt-1">
                      {item.children.map((c) => (
                        <Link
                          key={c.href}
                          href={c.href}
                          className="block px-3 py-2 text-sm text-[var(--ivory)]/60 hover:text-[var(--gold)] transition"
                          onClick={() => setMobileOpen(false)}
                        >
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  </details>
                ) : (
                  <Link
                    href={item.href}
                    className="block px-3 py-2 text-[var(--ivory)]/85 hover:text-[var(--gold)] text-sm transition"
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            ))}
            <div className="pt-2 border-t border-white/10 mt-2">
              <Link href="/login" className="block px-3 py-2 text-sm text-[var(--ivory)]/80 hover:text-[var(--gold)]" onClick={() => setMobileOpen(false)}>
                ورود / ثبت‌نام
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}