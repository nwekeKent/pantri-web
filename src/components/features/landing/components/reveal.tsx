import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
};

/**
 * Fade + rise into view, once. The standard scroll-reveal for landing copy.
 * Reduced-motion users see content immediately with no movement.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={
        reduce ? false : { opacity: 0, transform: "translateY(20px)" }
      }
      whileInView={{ opacity: 1, transform: "translateY(0px)" }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

type ClipRevealProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
};

/**
 * Image reveal: clip-path opens from the bottom while the content settles
 * from a slight scale. Wraps mockups/screenshots; reduced motion shows
 * the image immediately.
 */
export function ClipReveal({ children, delay = 0, className }: ClipRevealProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
      whileInView={{ clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ duration: 0.7, ease: EASE_OUT, delay }}
      className={cn("overflow-hidden", className)}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0.6, transform: "scale(1.05)" }}
        whileInView={{ opacity: 1, transform: "scale(1)" }}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        transition={{ duration: 0.7, ease: EASE_OUT, delay }}
        className="h-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
