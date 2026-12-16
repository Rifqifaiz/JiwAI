import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "soft";
type Size = "md" | "lg" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold tracking-[-0.01em] transition-[background-color,transform,opacity] duration-200 ease-calm active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-paper shadow-soft hover:bg-ink/90",
  secondary: "border border-ink/70 text-ink bg-transparent hover:bg-ink/5",
  ghost: "text-ink hover:bg-ink/5",
  soft: "bg-white/60 text-ink shadow-soft hover:bg-white/80",
};

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-4 text-[14px]",
  md: "min-h-12 px-6 text-[15px]",
  lg: "min-h-14 px-7 text-[15px]",
};

interface Common {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

type AsButton = Common & Omit<ComponentProps<"button">, keyof Common> & { href?: undefined };
type AsLink = Common & Omit<ComponentProps<typeof Link>, keyof Common> & { href: string };

export function Button(props: AsButton | AsLink) {
  const { variant = "primary", size = "md", block, icon, className, children, ...rest } = props;
  const cls = cn(base, variants[variant], sizes[size], block && "w-full", className);
  const content = (
    <>
      {children}
      {icon}
    </>
  );
  if ("href" in rest && rest.href !== undefined) {
    return (
      <Link {...(rest as Omit<AsLink, keyof Common>)} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" {...(rest as ComponentProps<"button">)} className={cls}>
      {content}
    </button>
  );
}
