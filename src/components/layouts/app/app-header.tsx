import { Icon } from "@/components/ui/icon";
import { BellIcon, CogIcon, UserLove02Icon } from "@hugeicons/core-free-icons";

export const AppHeader = () => {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <header className="flex items-center mt-2 justify-between h-25 py-5 border bg-card px-5">
      <div>
        <h1 className="text-3xl font-semibold">
          Hello, Kent <span className="inline-block">👋</span>
        </h1>
        <p className="text-base text-para mt-0.5 font-light">{today}</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-lg font-semibold">Kent K.</p>
            <p className="text-m text-para font-light">kent@pantree.app</p>
          </div>
          <button className="w-15 h-15 rounded-full border  text-para flex items-center justify-center overflow-hidden">
            <Icon icon={UserLove02Icon} size={30} />
          </button>
        </div>

        <div className="h-15 w-px bg-para opacity-50" />

        <button className="w-15 h-15 rounded-full border flex items-center justify-center hover:bg-gray-50 text-para transition-colors">
          <Icon icon={CogIcon} size={30} />
        </button>

        <button className="w-15 h-15 rounded-full border flex items-center justify-center hover:bg-gray-50 text-para transition-colors relative">
          <Icon icon={BellIcon} size={30} />
        </button>
      </div>
    </header>
  );
};
