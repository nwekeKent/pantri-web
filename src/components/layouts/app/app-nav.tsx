import { Link, useLocation } from "@tanstack/react-router";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import {
  ShoppingCartCheck01Icon,
  ChefIcon,
  FridgeIcon,
  Home01Icon,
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
  { type: "link", title: "Household", to: "/app/household", icon: Home01Icon },
];

export const AppNav = () => {
  const { pathname } = useLocation();

  return (
    <motion.nav
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-card rounded-full h-15 px-1 py-1 shadow-lg"
    >
      {navItems.map((item) => {
        const isActive = pathname === item.to || pathname === `${item.to}/`;

        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              "relative flex items-center h-full gap-1.5 px-4 py-2 rounded-full text-para transition-colors duration-200",
              isActive ? "text-primary" : "hover:text-foreground",
            )}
          >
            {/* Shared layout indicator — slides and resizes between tabs */}
            {isActive && (
              <motion.div
                layoutId="app-nav-indicator"
                className="absolute inset-0 bg-background/40 shadow-sm rounded-full"
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 30,
                }}
              />
            )}

            <span className="relative z-10 flex flex-col items-center gap-1.5">
              <Icon icon={item.icon} size={22} strokeWidth={1} />
              {/*<span className="text-[10px] font-medium whitespace-nowrap">
                {item.title}
              </span>*/}
            </span>
          </Link>
        );
      })}
    </motion.nav>
  );
};
