import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useUpdateProfile() {
  const mutation = useMutation(api.auth.updateProfile);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (name: string) => {
      requireOnline();
      await mutation({ name });
    },
    [mutation, requireOnline],
  );
}
