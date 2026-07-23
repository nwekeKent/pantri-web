export function SectionLabel({
  children,
  index,
  total = 6,
}: {
  children: React.ReactNode;
  index?: string;
  total?: number;
}) {
  return (
    <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1d6d54]">
      {index && <span className="text-[#6b7b6f]">[{index} of {total}]</span>}
      <span>{children}</span>
    </div>
  );
}
