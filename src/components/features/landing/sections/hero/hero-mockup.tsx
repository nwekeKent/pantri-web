import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import listLight from "@/assets/pantri-screens/list-light.webp";
import listDark from "@/assets/pantri-screens/list-dark.webp";
import dashboardLight from "@/assets/pantri-screens/dashboard-light.webp";
import dashboardDark from "@/assets/pantri-screens/dashboard-dark.webp";
import pushLight from "@/assets/pantri-screens/push-to-list-light.webp";
import pushDark from "@/assets/pantri-screens/push-to-list-dark.webp";

// Three plain phone screenshots (780×1688) instead of one flattened collage,
// so the hero loads ~80 KB of images rather than a 1.2 MB composite.
const screens = [
  { alt: "Shopping list with ticked and unticked items", light: listLight, dark: listDark },
  { alt: "Pantry dashboard with stock totals by category", light: dashboardLight, dark: dashboardDark },
  { alt: "Pushing a recipe to a list, skipping what's in the pantry", light: pushLight, dark: pushDark },
];

export function HeroMockup() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <div className="mx-auto grid w-full max-w-4xl grid-cols-3 items-start gap-3 sm:gap-6">
      {screens.map((screen, index) => (
        <img
          key={screen.alt}
          src={isDark ? screen.dark : screen.light}
          alt={screen.alt}
          width={780}
          height={1688}
          loading="eager"
          fetchPriority={index === 1 ? "high" : "auto"}
          className={cn(
            "landing-screen block h-auto w-full",
            index !== 1 && "mt-8 sm:mt-14",
          )}
        />
      ))}
    </div>
  );
}
