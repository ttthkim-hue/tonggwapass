'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: '통합 검수' },
  { href: '/kc-label/', label: 'KC·한글라벨' },
  { href: '/mfds-check/', label: '식약처 상세페이지' },
  { href: '/fda-mocra/', label: 'FDA·EU 수출라벨' },
  { href: '/api-docs/', label: 'AI·API' },
  { href: '/guide/', label: '안내' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  const cleanPath = (pathname || '/').replace(/\/$/, '') || '/';
  const isHeroHome = cleanPath === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => {
    const cleanHref = href.replace(/\/$/, '') || '/';
    return cleanPath === cleanHref;
  };

  const darkHeader = isHeroHome && !scrolled;

  return (
    <header
      className={`${
        isHeroHome ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
      } z-40 transition-colors duration-200 ${
        darkHeader
          ? 'bg-[#050C18]/45 backdrop-blur-md border-b border-white/10'
          : 'bg-white/95 backdrop-blur-md border-b border-[var(--border-hairline)] shadow-[0_1px_12px_rgba(15,23,42,0.04)]'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className={`flex items-center gap-2.5 shrink-0 hover:opacity-85 ${
            darkHeader ? 'text-white' : 'text-[var(--ink-primary)]'
          }`}
        >
          <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.45)]">
            <ShieldCheck className="w-5 h-5" strokeWidth={2.2} />
          </span>
          <span className="text-[19px] font-extrabold tracking-[-0.03em]">
            통과패스
          </span>
        </Link>

        <nav
          aria-label="주요 검수 도구"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-lg text-[14px] font-medium whitespace-nowrap ${
                  darkHeader
                    ? active
                      ? 'bg-white/15 text-white font-semibold'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    : active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/guide/#early-access"
          className={`shrink-0 text-[14px] font-semibold px-4 py-2 rounded-lg ${
            darkHeader
              ? 'bg-white text-[#090E1A] hover:bg-slate-100'
              : 'bg-[var(--ink-primary)] text-white hover:bg-[#1e293b]'
          }`}
        >
          프로 사전신청
        </Link>
      </div>

      <nav
        aria-label="모바일 도구 전환"
        className={`md:hidden border-t overflow-x-auto ${
          darkHeader
            ? 'border-white/10 bg-[#050C18]/85'
            : 'border-[var(--border-hairline)] bg-white'
        }`}
      >
        <div className="flex items-center gap-1 px-3 py-2 min-w-max">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap ${
                  darkHeader
                    ? active
                      ? 'bg-white/15 text-white font-semibold'
                      : 'text-slate-300'
                    : active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
