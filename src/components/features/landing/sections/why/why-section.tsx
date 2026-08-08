import {
  Alert01Icon,
  Copy02Icon,
  Link03Icon,
  RefrigeratorIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { SectionLabel } from "../../components";

const whyItems = [
  { text: "See what is already in stock", icon: RefrigeratorIcon },
  { text: "See what's running low before it runs out", icon: Alert01Icon },
  { text: "Avoid buying the same thing twice", icon: Copy02Icon },
  { text: "Keep pantry items connected to lists", icon: Link03Icon },
];

export function WhySection() {
  return (
    <section
      id="why"
      className="grid gap-10 border-b border-border px-4 py-16 sm:px-6 lg:grid-cols-[0.75fr_1.25fr] lg:px-8 lg:py-24"
    >
      <div className="flex flex-col gap-4">
        <SectionLabel>Why Pantri</SectionLabel>
        <p className="max-w-sm text-sm leading-relaxed text-para">
          A shared kitchen works better when everyone can see the same thing.
        </p>
      </div>
      <div className="flex flex-col gap-8">
        <h2 className="max-w-2xl text-balance font-heading text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-5xl">
          Your pantry shouldn't live in one person's head.
        </h2>
        <p className="max-w-2xl text-pretty text-base leading-relaxed text-para">
          When one person knows what's left, everyone else has to guess. Pantri
          gives the household one current place to check, update, and shop from.
        </p>
        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
          {whyItems.map((item) => (
            <div key={item.text} className="bg-card p-5">
              <div
                className="mb-8 grid size-10 place-items-center rounded-sm bg-background text-primary"
                aria-hidden="true"
              >
                <Icon icon={item.icon} size={20} strokeWidth={1.5} />
              </div>
              <p className="font-heading text-sm font-medium leading-snug tracking-[-0.01em] text-card-foreground">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
