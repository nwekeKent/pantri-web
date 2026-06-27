import { motion } from "motion/react";
import { Icon } from "@/components/ui/icon";
import { BellIcon, UserLove02Icon } from "@hugeicons/core-free-icons";
import { useState, useEffect } from "react";

export const AppHeader = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-10 border-b border-card flex items-center justify-between h-15 py-3 px-[10%]"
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

      <span className="text-xl font-bold">Pantree</span>

      <div className="flex items-center gap-3">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-10 h-10 rounded-full border flex items-center justify-center text-para"
        >
          <Icon icon={BellIcon} size={22} />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-10 h-10 rounded-full border flex items-center justify-center text-para"
        >
          <Icon icon={UserLove02Icon} size={22} />
        </motion.button>
      </div>
    </motion.header>
  );
};
