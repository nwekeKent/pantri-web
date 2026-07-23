import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function BracketButton({
  to,
  children,
  size = "default",
}: {
  to: string;
  children: React.ReactNode;
  size?: "default" | "lg";
}) {
  return (
    <Button
      asChild
      size={size}
      className="relative rounded-none border-[#142016] bg-[#142016] px-5 text-[#f7f4ea] hover:bg-[#253429]"
    >
      <Link to={to}>
        <span className="absolute -left-1 -top-1 size-2 border-l border-t border-[#1d9e75]" />
        <span className="absolute -right-1 -top-1 size-2 border-r border-t border-[#1d9e75]" />
        <span className="absolute -bottom-1 -left-1 size-2 border-b border-l border-[#1d9e75]" />
        <span className="absolute -bottom-1 -right-1 size-2 border-b border-r border-[#1d9e75]" />
        {children}
      </Link>
    </Button>
  );
}
