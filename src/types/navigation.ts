import type { IconSvgElement } from "@hugeicons/react";

type BaseNavItem = {
  title: string;
  icon: IconSvgElement;
};

export type NavLinkItem = BaseNavItem & {
  type: "link";
  to: string;
};

export type NavActionItem = BaseNavItem & {
  type: "action";
  onClick: () => void;
};

export type NavItem = NavLinkItem | NavActionItem;
