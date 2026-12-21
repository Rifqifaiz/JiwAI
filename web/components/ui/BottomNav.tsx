"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FlaskConical, Home, MessagesSquare, Sprout, Wind } from "lucide-react";
import { cn } from "@/lib/cn";
import { useLang } from "@/lib/i18n";

const items = [
  { href: "/beranda", id: "Beranda", en: "Home", Icon: Home },
  { href: "/lab", id: "Lab", en: "Lab", Icon: FlaskConical },
  { href: "/kebun", id: "Kebun", en: "Garden", Icon: Sprout },
  { href: "/cerita", id: "Cerita", en: "Co-Pilot", Icon: MessagesSquare },
  { href: "/reda", id: "Reda", en: "Calm", Icon: Wind },
];

export function BottomNav() {
  const path = usePathname();
  const { isEn } = useLang();

  return (
    <nav
      aria-label={isEn ? "Main navigation" : "Navigasi utama"}
      className="sticky bottom-0 z-30 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-2"
    >
      <ul className="flex items-center justify-around rounded-full bg-paper/85 px-2 py-1 shadow-lift backdrop-blur-md">
        {items.map(({ href, id, en, Icon }) => {
          const active = path.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-full text-[11px] transition-colors duration-200",
                  active ? "font-semibold text-ink" : "text-ink/70"
                )}
              >
                <span className={cn("grid h-7 w-10 place-items-center rounded-full transition-colors", active && "bg-sage/45")}>
                  <Icon size={20} strokeWidth={1.5} aria-hidden />
                </span>
                {isEn ? en : id}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
