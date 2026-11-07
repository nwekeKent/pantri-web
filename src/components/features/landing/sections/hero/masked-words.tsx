import { motion, useReducedMotion } from "motion/react";
import { EASE_OUT } from "@/lib/ease";

type MaskedWordsProps = {
  text: string;
  /** Delay before the first word starts, in seconds. */
  delay?: number;
  /** Delay between words, in seconds. */
  stagger?: number;
};

/**
 * Word-by-word masked reveal for headlines. Each word sits in an
 * overflow-hidden wrapper and slides up from below the baseline.
 * Reduced motion renders the plain text (parent handles the fade).
 */
export function MaskedWords({ text, delay = 0, stagger = 0.05 }: MaskedWordsProps) {
  const reduce = useReducedMotion();
  const words = text.split(" ");

  if (reduce) {
    return <>{text}</>;
  }

  return (
    <>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom"
        >
          <motion.span
            initial={{ transform: "translateY(110%)" }}
            animate={{ transform: "translateY(0%)" }}
            transition={{
              duration: 0.65,
              ease: EASE_OUT,
              delay: delay + index * stagger,
            }}
            className="inline-block will-change-transform"
          >
            {word}
            {index < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </>
  );
}
