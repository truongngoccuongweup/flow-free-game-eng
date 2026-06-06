'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Home' },
  { href: '/campaign', label: 'Campaign' },
  { href: '/stats', label: 'Stats' },
  { href: '/settings', label: 'Settings' },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="flex justify-around items-center py-2" style={{ borderTop: '1px solid var(--border)', background: 'var(--card)' }}>
      {items.map((it) => {
        const active = path === it.href;
        return (
          <Link key={it.href} href={it.href} className="flex flex-col items-center gap-1 px-3 text-[10px] font-semibold"
            style={{ color: active ? 'var(--brand)' : 'var(--muted)' }} aria-current={active ? 'page' : undefined}>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
