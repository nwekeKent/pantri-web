import { Icon } from "@/components/ui/icon";
import { BellIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import LogoLight from "@/assets/branding/pantri-logo-light.svg";
import LogoDark from "@/assets/branding/pantri-logo.svg";
import { Button } from "@/components/ui/button";
import { Search } from "@/components/ui/search";
import { ThemeToggle } from "@/components/motion/theme-toggle";
import { EASE_OUT_CSS } from "@/lib/ease";
import { cn } from "@/lib/utils";

const GLASS_TRANSITION =
  `background-color 250ms ${EASE_OUT_CSS}, backdrop-filter 250ms ${EASE_OUT_CSS}` as const;
const FADE_TRANSITION = `opacity 250ms ${EASE_OUT_CSS}` as const;

export const AppHeader = ({ onOpenSearch }: { onOpenSearch: () => void }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const { resolvedTheme } = useTheme();
  const logoSrc = resolvedTheme === "dark" ? LogoLight : LogoDark;

  useEffect(() => {
    // Small dead zone prevents glass from flickering on micro-scrolls
    // and sub-pixel scroll events (e.g. trackpad resting touch).
    const onScroll = () => setIsScrolled(window.scrollY > 5);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-40 border-b border-border flex items-center justify-between h-[calc(3.75rem+env(safe-area-inset-top))] pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 px-4 md:px-[10%]",
        isScrolled
          ? "bg-background/20 backdrop-blur-xl backdrop-saturate-150"
          : "bg-background/95",
      )}
      style={{ transition: GLASS_TRANSITION }}
    >
      <div
        className="absolute inset-x-0 bottom-0 h-px bg-card"
        style={{ opacity: isScrolled ? 1 : 0, transition: FADE_TRANSITION }}
      />

      <img src={logoSrc} alt="Pantree Logo" className="w-auto h-8" />

      <div className="flex items-center gap-3">
        {/* Full search input — hidden on mobile */}
        <div className="hidden md:block">
          <Search
            readOnly
            onClick={onOpenSearch}
            onFocus={onOpenSearch}
            className="cursor-pointer [&_input]:cursor-pointer"
          />
        </div>

        {/* Search icon button — visible only on mobile */}
        <Button
          aria-label="Search"
          variant="outline"
          size="icon-lg"
          className="md:hidden"
          onClick={onOpenSearch}
        >
          <Icon icon={Search01Icon} size={22} />
        </Button>

        <Button aria-label="Notifications" variant="outline" size="icon-lg">
          <Icon icon={BellIcon} size={22} />
        </Button>

        <ThemeToggle
          variant="circle-blur"
          start="bottom-up"
          className="rounded-lg border border-border text-para hover:text-foreground bg-background p-2.5"
          iconClassName="h-5 w-5"
        />
      </div>
    </header>
  );
};
