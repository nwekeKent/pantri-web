import { motion } from "motion/react";
import { Icon } from "@/components/ui/icon";
import { BellIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { useState, useEffect } from "react";
import AppLogo from "@/assets/branding/pantri-logo-light.svg";
import { Button } from "@/components/ui/button";
import { Search } from "@/components/ui/search";
import { ThemeToggle } from "@/components/motion/theme-toggle";

export const AppHeader = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-10 border-b border-border flex items-center justify-between h-15 py-3 px-[10%]"
      animate={{
        backgroundColor: isScrolled ? "var(--color-background)" : "transparent",
        backdropFilter: isScrolled ? "blur(12px)" : "blur(0px)",
      }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      <motion.div
        className="absolute inset-x-0 bottom-0 h-px bg-card"
        animate={{ opacity: isScrolled ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />

      <img src={AppLogo} alt="Pantree Logo" className="w-auto h-8" />

      <div className="flex items-center gap-3">
        {/* Full search input — hidden on mobile */}
        <div className="hidden md:block">
          <Search />
        </div>

        {/* Search icon button — visible only on mobile */}
        <Button variant="outline" size="icon-lg" className="md:hidden">
          <Icon icon={Search01Icon} size={22} />
        </Button>

        <Button variant="outline" size="icon-lg">
          <Icon icon={BellIcon} size={22} />
        </Button>

        <ThemeToggle
          variant="rectangle"
          start="bottom-up"
          className="rounded-lg border border-border bg-background p-2.5"
          iconClassName="h-5 w-5"
        />
      </div>
    </motion.header>
  );
};
