import { motion, useIsPresent, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export function AnimatedItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const present = useIsPresent();
  return (
    <motion.div
      className={className}
      inert={!present}
      layout={reduced ? false : "position"}
      initial={reduced ? false : { opacity: 0, scale: 0.86 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? undefined : { opacity: 0, scale: 0.86 }}
      transition={{ duration: reduced ? 0 : 0.16, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
