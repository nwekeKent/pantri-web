import { useState } from "react";
import { SectionLabel } from "../../components";

const faqs = [
  {
    question: "How do I sign in?",
    answer:
      "Enter your email and Pantri sends a one-time verification code. No password to remember.",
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
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      className="border-b border-border px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="flex flex-col gap-4">
          <SectionLabel>Questions</SectionLabel>
          <h2 className="max-w-sm text-balance font-heading text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-5xl">
            Clear answers before you open the app.
          </h2>
        </div>
        <div className="overflow-hidden rounded-lg border border-border bg-border">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            const answerId = `landing-faq-answer-${index}`;

            return (
              <article key={item.question} className="border-b border-border last:border-b-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  className="flex w-full items-center justify-between gap-6 bg-card px-5 py-5 text-left transition-colors hover:bg-muted sm:px-6"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                >
                  <span className="text-pretty font-heading text-lg font-medium leading-snug tracking-[-0.01em] text-card-foreground sm:text-xl">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-xl font-light text-primary"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                <div
                  id={answerId}
                  hidden={!isOpen}
                  className="bg-card px-5 pb-5 text-sm leading-relaxed text-para sm:px-6"
                >
                  {item.answer}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
