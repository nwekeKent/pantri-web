export function SectionLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-primary">
      <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
