import { cn } from "@/lib/utils";

function initials(name: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function AvatarInitials({
  name,
  image,
  className,
}: {
  name: string | null;
  image?: string | null;
  className?: string;
}) {
  if (image) {
    return (
      <img
        src={image}
        alt=""
        className={cn("h-10 w-10 rounded-full object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full border border-border bg-background text-sm font-semibold text-foreground",
        className,
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </div>
  );
}
