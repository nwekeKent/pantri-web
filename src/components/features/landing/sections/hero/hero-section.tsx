import { Link } from "@tanstack/react-router";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { EASE_OUT, SPRING_MOUSE } from "@/lib/ease";
import { SectionLabel } from "../../components";
import { HeroMockup } from "./hero-mockup";
import { MaskedWords } from "./masked-words";

export function HeroSection() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const parallaxY = useSpring(
    useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -32]),
    SPRING_MOUSE,
  );

  const rise = (delay: number) => ({
    initial: reduce
      ? false
      : ({ opacity: 0, transform: "translateY(16px)" } as const),
    animate: { opacity: 1, transform: "translateY(0px)" },
    transition: { duration: 0.55, ease: EASE_OUT, delay },
  });

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-border px-4 py-20 sm:px-8 sm:py-28 lg:px-10 lg:py-32"
    >
      <div className="flex flex-col items-center gap-14 text-center">
        <div className="flex max-w-4xl flex-col items-center gap-7">
          <motion.div {...rise(0)}>
            <SectionLabel>For the people who share a kitchen</SectionLabel>
          </motion.div>
          <h1 className="max-w-3xl text-balance font-heading text-5xl font-medium leading-none tracking-[-0.04em] text-foreground sm:text-[3.5rem] lg:text-[4rem]">
            <MaskedWords
              text="One kitchen. Everyone in the loop."
              delay={0.1}
            />
          </h1>
          <motion.p
            {...rise(0.35)}
            className="max-w-xl text-pretty text-base leading-relaxed text-para sm:text-lg"
          >
            Pantri connects your pantry, shopping lists, and recipes so everyone
            can see what's running low, what's already on the list, and what
            dinner needs.
          </motion.p>
          <motion.div
            {...rise(0.5)}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Button asChild size="lg" className="landing-pressable">
              <Link to="/login">Start using Pantri</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="landing-pressable">
              <a href="#why">See why it works</a>
            </Button>
          </motion.div>
        </div>
        <motion.div style={{ y: parallaxY }} className="w-full">
          <motion.div
            initial={
              reduce
                ? false
                : { opacity: 0, transform: "translateY(24px) scale(0.98)" }
            }
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.65 }}
            className="w-full"
          >
            <HeroMockup />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
