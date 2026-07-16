import { useOnlineStatus } from "@/hooks/use-online-status";

export function OfflineBanner() {
  const { isOffline } = useOnlineStatus();

  if (!isOffline) return null;

  return (
    <div className="fixed left-4 right-4 top-[calc(5rem+env(safe-area-inset-top))] z-40 mx-auto max-w-2xl rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-center text-xs font-medium text-amber-500 shadow-sm backdrop-blur">
      Offline. Showing last synced data.
    </div>
  );
}
