import { FrameMarker, SectionLabel } from "../../components";

const faqs = [
  {
    question: "Do I need a password?",
    answer:
      "No. Pantri uses email magic links, so you can sign in without managing a password.",
  },
  {
    question: "Can I share it with my household?",
    answer: "Yes. Owners can create invite links and assign roles.",
  },
  {
    question: "Can I use Pantri offline?",
    answer:
      "You can view recently loaded data offline. Saving changes requires a connection.",
  },
  {
    question: "Can recipes become shopping lists?",
    answer:
      "Yes. Save a recipe once, then push its ingredients to restock or custom shopping lists.",
  },
  {
    question: "Can I use it on my phone?",
    answer: "Yes. Pantri is mobile-friendly and installable as a PWA.",
  },
];

export function FaqSection() {
  return (
    <section
      id="faq"
      className="relative border-b border-[#224a2d]/15 px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <FrameMarker className="-bottom-1.5 -left-1.5 hidden sm:block" />
      <FrameMarker className="-bottom-1.5 -right-1.5 hidden sm:block" />
      <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="flex flex-col gap-4">
          <SectionLabel>Questions</SectionLabel>
          <h2 className="max-w-sm font-heading text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-5xl">
            Clear answers before you open the app.
          </h2>
        </div>
        <div className="grid gap-px overflow-hidden border border-[#224a2d]/15 bg-[#224a2d]/15">
          {faqs.map((item) => (
            <article key={item.question} className="landing-hover-lift bg-[#f7f4ea] p-5 sm:p-6">
              <h3 className="flex gap-4 font-heading text-xl font-semibold tracking-tight">
                <span className="text-xs font-medium text-[#6b7b6f]">{String(faqs.indexOf(item) + 1).padStart(2, "0")}</span>
                {item.question}
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#4d5e50]">
                {item.answer}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
