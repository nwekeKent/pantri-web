import { motion, useReducedMotion } from "motion/react";
import {
  Alert01Icon,
  Copy02Icon,
  Link03Icon,
  RefrigeratorIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { EASE_OUT } from "@/lib/ease";
import { Reveal, SectionLabel } from "../../components";

const whyItems = [
  { text: "See what is already in stock", icon: RefrigeratorIcon },
  { text: "See what's running low before it runs out", icon: Alert01Icon },
  { text: "Avoid buying the same thing twice", icon: Copy02Icon },
  { text: "Keep pantry items connected to lists", icon: Link03Icon },
];

export function WhySection() {
  const reduce = useReducedMotion();

  return (
    <section
      id="why"
      className="grid gap-10 border-b border-border px-4 py-16 sm:px-6 lg:grid-cols-[0.75fr_1.25fr] lg:px-8 lg:py-24"
    >
      <Reveal>
        <div className="flex flex-col gap-4">
          <SectionLabel>Why Pantri</SectionLabel>
          <p className="max-w-sm text-sm leading-relaxed text-para">
            A shared kitchen works better when everyone can see the same thing.
          </p>
        </div>
      </Reveal>
      <div className="flex flex-col gap-8">
        <Reveal delay={0.08}>
          <h2 className="max-w-2xl text-balance font-heading text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-5xl">
            Your pantry shouldn't live in one person's head.
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="max-w-2xl text-pretty text-base leading-relaxed text-para">
            When one person knows what's left, everyone else has to guess. Pantri
            gives the household one current place to check, update, and shop from.
          </p>
        </Reveal>
        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
          {whyItems.map((item, index) => (
            <motion.div
              key={item.text}
              initial={
                reduce ? false : { opacity: 0, transform: "translateY(16px)" }
              }
              whileInView={{ opacity: 1, transform: "translateY(0px)" }}
              viewport={{ once: true, margin: "0px 0px -15% 0px" }}
              transition={{
                duration: 0.55,
                ease: EASE_OUT,
                delay: 0.24 + index * 0.06,
              }}
              className="landing-card bg-card p-5"
            >
              <motion.div
                initial={reduce ? false : { transform: "scale(0.92)" }}
                whileInView={{ transform: "scale(1)" }}
                viewport={{ once: true, margin: "0px 0px -15% 0px" }}
                transition={{
                  type: "spring",
                  duration: 0.5,
                  bounce: 0.2,
                  delay: 0.3 + index * 0.06,
                }}
                className="mb-8 grid size-10 place-items-center rounded-sm bg-background text-primary"
                aria-hidden="true"
              >
                <Icon icon={item.icon} size={20} strokeWidth={1.5} />
              </motion.div>
              <p className="font-heading text-sm font-medium leading-snug tracking-[-0.01em] text-card-foreground">
                {item.text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
