import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Tombol ikon bulat, area sentuh 44px. Wajib beri aria-label. */
export function IconButton({ className, ...rest }: ComponentProps<"button"> & { "aria-label": string }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        "grid size-11 place-items-center rounded-full text-ink transition-colors duration-200 hover:bg-ink/5",
        className
      )}
    />
  );
}
