import { ScreenAddToHomeIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { usePwaInstall } from "@/hooks/use-pwa-install";

export function InstallAppCard() {
  const { canInstall, install, isInstalled, isIOS } = usePwaInstall();

  if (isInstalled) return null;

  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon icon={ScreenAddToHomeIcon} size={18} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Install Pantri
          </h2>
          <p className="text-sm text-para">
            Keep your pantry and shopping lists close at hand, even when you are
            offline.
          </p>
        </div>
      </div>

      {canInstall ? (
        <Button className="mt-4 w-full" onClick={() => void install()}>
          Install Pantri
        </Button>
      ) : isIOS ? (
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-para">
          <li>Tap the Share button in your browser.</li>
          <li>Choose Add to Home Screen.</li>
          <li>Tap Add to finish.</li>
        </ol>
      ) : (
        <p className="mt-4 text-sm leading-6 text-para">
          Open your browser menu and choose Install app or Add to Home Screen.
        </p>
      )}
    </section>
  );
}
