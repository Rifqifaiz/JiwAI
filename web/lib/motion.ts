import type { Transition, Variants } from "framer-motion";

/** Transisi kalem standar (200–300ms). */
export const calm: Transition = { duration: 0.28, ease: [0.22, 1, 0.36, 1] };

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: calm },
  exit: { opacity: 0, y: -6, transition: { duration: 0.2 } },
};

export const fadeSlide: Variants = {
  hidden: { opacity: 0, x: 16 },
  show: { opacity: 1, x: 0, transition: calm },
  exit: { opacity: 0, x: -16, transition: { duration: 0.2 } },
};

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};
