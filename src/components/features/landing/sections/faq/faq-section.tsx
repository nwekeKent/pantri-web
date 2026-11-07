import { BouncyAccordion } from "@/components/motion/bouncy-accordion";
import { Reveal, SectionLabel } from "../../components";

const faqs = [
  {
    question: "How do I sign in?",
    answer:
      "Enter your email and we'll send a one-time verification code. No password to remember.",
  },
  {
    question: "Can I share Pantri with my household?",
    answer:
      "Yes. Owners can create secure invite links and assign editor or viewer access.",
  },
  {
    question: "Can I use Pantri offline?",
    answer:
      "Recently loaded data stays available to view offline. Changes require a connection and are not queued.",
  },
  {
    question: "Can recipes become shopping lists?",
    answer:
      "Yes. Save a recipe, then add its ingredients to the restock list or a custom list.",
  },
  {
    question: "Can I install Pantri on my phone?",
    answer:
      "Yes. Pantri is a mobile-first PWA that can be installed from a supported browser.",
  },
];

export function FaqSection() {
  return (
    <section
      id="faq"
      className="border-b border-border px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="flex flex-col gap-4">
          <Reveal>
            <SectionLabel>Questions</SectionLabel>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="max-w-sm text-balance font-heading text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-5xl">
              Clear answers before you open the app.
            </h2>
          </Reveal>
        </div>
        <BouncyAccordion
          items={faqs.map((item) => ({
            id: item.question.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            title: item.question,
            description: item.answer,
          }))}
          className="overflow-hidden rounded-lg"
          classNames={{
            trigger:
              "min-h-[64px] px-5 text-left hover:bg-muted/70 sm:px-6",
            title:
              "whitespace-normal text-pretty font-heading text-base font-medium leading-snug tracking-[-0.01em] text-card-foreground",
            chevron: "text-primary",
            content: "bg-card",
            description: "text-sm leading-relaxed text-para",
          }}
        />
      </div>
    </section>
  );
}
