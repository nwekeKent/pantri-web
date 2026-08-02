import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  error: Error | null;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("App content failed to render", error, info);
    }
  }

  handleRetry = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[calc(var(--app-viewport-height)-12rem)] flex-col items-center justify-center gap-4 px-4 text-center">
          <div className="flex max-w-sm flex-col gap-2">
            <h1 className="text-lg font-semibold text-foreground">
              We couldn&apos;t load this page
            </h1>
            <p className="text-sm leading-6 text-para">
              Something went wrong while loading your household data. Try again
              or check your connection.
            </p>
          </div>
          <Button type="button" onClick={this.handleRetry}>
            Try again
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
