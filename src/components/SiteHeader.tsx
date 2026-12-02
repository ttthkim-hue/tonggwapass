'use client';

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

  const isActive = (href: string) => {
    const cleanPath = (pathname || '/').replace(/\/$/, '') || '/';
    const cleanHref = href.replace(/\/$/, '') || '/';
    return cleanPath === cleanHref;
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[var(--border-hairline)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 text-[var(--ink-primary)] hover:opacity-85"
        >
          <span className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center">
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
                  active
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
          className="shrink-0 text-[14px] font-semibold px-3.5 py-2 rounded-lg bg-[var(--ink-primary)] text-white hover:bg-[#1e293b]"
        >
          프로 사전신청
        </Link>
      </div>

      <nav
        aria-label="모바일 도구 전환"
        className="md:hidden border-t border-[var(--border-hairline)] bg-white overflow-x-auto"
      >
        <div className="flex items-center gap-1 px-3 py-2 min-w-max">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap ${
                  active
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
