"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FlaskConical, Home, MessagesSquare, Sprout, Wind } from "lucide-react";
import { cn } from "@/lib/cn";

const items = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/lab", label: "Lab", Icon: FlaskConical },
  { href: "/kebun", label: "Kebun", Icon: Sprout },
  { href: "/cerita", label: "Cerita", Icon: MessagesSquare },
  { href: "/reda", label: "Reda", Icon: Wind },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="sticky bottom-0 z-30 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-2">
      <ul className="flex items-center bg-paper/85 backdrop-blur-md justify-around rounded-full px-2 py-1 shadow-lift">
        {items.map(({ href, label, Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-full text-[11px] transition-colors duration-200",
                  active ? "text-ink font-semibold" : "text-ink/70"
                )}
              >
                <span className={cn("grid h-7 w-10 place-items-center rounded-full transition-colors", active && "bg-sage/45")}>
                  <Icon size={20} strokeWidth={1.5} aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
