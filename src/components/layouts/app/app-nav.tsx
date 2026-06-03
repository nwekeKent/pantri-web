import { Link } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ShoppingCartCheck01Icon,
  ChefIcon,
  FridgeIcon,
  BadgePlusIcon,
} from "@hugeicons/core-free-icons";
import type { NavItem, NavLinkItem } from "@/types/navigation";
import { cn } from "@/lib/utils";

const navItems: NavItem[] = [
  { type: "link", title: "Pantry", to: "/app", icon: FridgeIcon },
  {
    type: "link",
    title: "Lists",
    to: "/app/shopping-lists",
    icon: ShoppingCartCheck01Icon,
  },
  {
    type: "action",
    title: "Add",
    icon: BadgePlusIcon,
    onClick: () => alert("Add"),
  },
  { type: "link", title: "Recipes", to: "/app/recipes", icon: ChefIcon },

  // {
  //   type: "link",
  //   title: "household",
  //   to: "/app/household",
  //   icon: UserGroupIcon,
  // },
];

function isLinkItem(item: NavItem): item is NavLinkItem {
  return item.type === "link";
}

export const AppNav = () => {
  const navClassName = `flex items-center px-3 py-2  text-gray-500 hover:text-foreground hover:rotate-30 hover:scale-90 transition-all duration-300`;
  return (
    <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white border px-5 py-3 shadow-lg">
      {navItems.map((item) => {
        if (isLinkItem(item)) {
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(navClassName, "data-[status=active]:text-primary")}
            >
              <HugeiconsIcon icon={item.icon} size={40} strokeWidth={1} />
            </Link>
          );
        }

        return (
          <button
            key={item.title}
            type="button"
            onClick={item.onClick}
            className={cn(navClassName)}
          >
            <HugeiconsIcon icon={item.icon} size={40} strokeWidth={1} />
          </button>
        );
      })}
    </nav>
  );
};
