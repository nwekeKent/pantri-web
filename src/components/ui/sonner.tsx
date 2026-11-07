import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { Icon } from "@/components/ui/icon";
import {
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  Alert02Icon,
  MultiplicationSignCircleIcon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";

const Toaster = ({ ...props }: ToasterProps) => {
  // resolvedTheme is the theme actually applied ("light" | "dark"). Passing
  // it keeps sonner's built-in colours in step with the app, not the OS.
  const { resolvedTheme = "dark" } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <Icon icon={CheckmarkCircle02Icon} size={16} strokeWidth={2} className="text-emerald-500" />
        ),
        info: (
          <Icon icon={InformationCircleIcon} size={16} strokeWidth={2} className="text-sky-500" />
        ),
        warning: (
          <Icon icon={Alert02Icon} size={16} strokeWidth={2} className="text-amber-500" />
        ),
        error: (
          <Icon icon={MultiplicationSignCircleIcon} size={16} strokeWidth={2} className="text-destructive" />
        ),
        loading: (
          <Icon icon={Loading03Icon} size={16} strokeWidth={2} className="animate-spin text-primary" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
          // `!` beats sonner's attribute selectors.
          description: "text-muted-foreground!",
          actionButton: "bg-primary! text-primary-foreground!",
          cancelButton: "bg-muted! text-foreground!",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
