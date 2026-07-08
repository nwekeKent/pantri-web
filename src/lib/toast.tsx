import { useEffect } from "react";
import {
  AnimatedToastStack,
  useAnimatedToastStack,
  type ToastInput,
} from "@/components/motion/animated-toast-stack";

type ToastApi = {
  show: (input: ToastInput) => string;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  loading: (title: string, description?: string) => void;
  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string;
      error: string | ((error: unknown) => string);
    },
  ) => Promise<T>;
  dismiss: (id: string) => void;
  clear: () => void;
};

let api: ToastApi | null = null;

export const toast = new Proxy({} as ToastApi, {
  get(_target, prop: keyof ToastApi) {
    return (...args: unknown[]) => {
      if (!api) {
        console.warn("Toast called before <Toaster /> is mounted");
        return;
      }
      const fn = api[prop];
      if (typeof fn === "function") {
        (fn as (...args: unknown[]) => unknown)(...args);
      }
    };
  },
});

export function Toaster() {
  const stack = useAnimatedToastStack({
    defaultDuration: 3600,
    limit: 5,
  });

  useEffect(() => {
    const instance: ToastApi = {
      show: (input: ToastInput) => stack.showToast(input),
      success: (title: string, description?: string) =>
        stack.showToast({ title, description, status: "success" }),
      error: (title: string, description?: string) =>
        stack.showToast({ title, description, status: "error" }),
      info: (title: string, description?: string) =>
        stack.showToast({ title, description, status: "info" }),
      loading: (title: string, description?: string) =>
        stack.showToast({ title, description, status: "loading", duration: 0 }),
      promise: async <T,>(
        promise: Promise<T>,
        messages: {
          loading: string;
          success: string;
          error: string | ((error: unknown) => string);
        },
      ) => {
        const id = stack.showToast({
          title: messages.loading,
          status: "loading",
          duration: 0,
        });
        try {
          const result = await promise;
          stack.updateToast(id, {
            title: messages.success,
            status: "success",
            duration: 3200,
          });
          return result;
        } catch (err) {
          const errorTitle =
            typeof messages.error === "function"
              ? messages.error(err)
              : messages.error;
          stack.updateToast(id, {
            title: errorTitle,
            status: "error",
            duration: 8000,
          });
          throw err;
        }
      },
      dismiss: (id: string) => stack.dismissToast(id),
      clear: () => stack.clearToasts(),
    };

    api = instance;

    return () => {
      api = null;
      stack.clearToasts();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatedToastStack
      toasts={stack.toasts}
      onDismiss={stack.dismissToast}
      position="bottom-right"
    />
  );
}
