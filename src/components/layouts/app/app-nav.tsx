import { Link, useLocation } from "@tanstack/react-router";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import {
  ShoppingCartCheck01Icon,
  ChefIcon,
  FridgeIcon,
UserSettings01Icon,
} from "@hugeicons/core-free-icons";
import type { NavLinkItem } from "@/types/navigation";

const navItems: NavLinkItem[] = [
  { type: "link", title: "Pantry", to: "/app", icon: FridgeIcon },
  {
    type: "link",
    title: "Lists",
    to: "/app/shopping-lists",
    icon: ShoppingCartCheck01Icon,
  },
  { type: "link", title: "Recipes", to: "/app/recipes", icon: ChefIcon },
  { type: "link", title: "Household", to: "/app/household", icon: UserSettings01Icon },
];

export const AppNav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex min-h-11.5 -translate-x-1/2 items-center gap-1 rounded-lg border border-border bg-card/20 px-1.5 py-1.5 shadow-lg backdrop-blur-xl backdrop-saturate-250">
      {navItems.map((item) => {
        const isActive =
          pathname === item.to ||
          pathname === `${item.to}/` ||
          (item.to !== "/app" && pathname.startsWith(`${item.to}/`)) ||
          (item.to === "/app" &&
            pathname.startsWith("/app/") &&
            !pathname.startsWith("/app/shopping-lists") &&
            !pathname.startsWith("/app/recipes") &&
            !pathname.startsWith("/app/household"));

        return (
          <Link
            key={item.to}
            to={item.to}
            aria-label={item.title}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative flex items-center h-full gap-1.5 px-3 py-2  text-para transition-colors duration-200",
              isActive ? "text-primary" : "hover:text-foreground",
            )}
          >
            {/* Shared layout indicator — slides and resizes between tabs */}
            {isActive && (
              <motion.div
                layoutId="app-nav-indicator"
                className="absolute inset-0 bg-background shadow-sm rounded-lg"
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 30,
                }}
              />
            )}

            <span className="relative z-10 flex  items-center gap-1.5">
              <Icon icon={item.icon} size={22} strokeWidth={1} />
            </span>
          </Link>
        );
      })}
    </nav>
  );
};
