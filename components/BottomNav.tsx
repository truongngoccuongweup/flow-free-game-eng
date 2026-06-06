'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, BarChart3, Settings, type LucideIcon } from 'lucide-react';

const items: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: '/', label: 'Home', Icon: Home },
  { href: '/campaign', label: 'Campaign', Icon: LayoutGrid },
  { href: '/stats', label: 'Stats', Icon: BarChart3 },
  { href: '/settings', label: 'Settings', Icon: Settings },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav
      className="flex justify-around items-stretch"
      style={{
        borderTop: '1px solid var(--border)',
        background: 'var(--card)',
        boxShadow: 'var(--shadow-card)',
        paddingTop: 8,
        paddingBottom: 'calc(8px + env(safe-area-inset-bottom))',
        minHeight: 64,
      }}
    >
      {items.map(({ href, label, Icon }) => {
        const active = href === '/' ? path === '/' : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold"
            style={{ minWidth: 56, color: active ? 'var(--brand)' : 'var(--muted)' }}
          >
            <span
              className="flex items-center justify-center rounded-2xl"
              style={{
                width: 48,
                height: 30,
                background: active ? 'color-mix(in srgb, var(--brand) 14%, transparent)' : 'transparent',
                transition: 'background .2s cubic-bezier(.25,.46,.45,.94), transform .2s cubic-bezier(.25,.46,.45,.94)',
                transform: active ? 'scale(1)' : 'scale(.96)',
              }}
            >
              <Icon size={24} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
