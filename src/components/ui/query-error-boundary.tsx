import { Component, type ErrorInfo, type ReactNode } from "react";

interface QueryErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode | ((reset: () => void) => ReactNode);
  /** Changing this value clears a caught error so children render again. */
  resetKey?: unknown;
}

interface QueryErrorBoundaryState {
  error: Error | null;
  resetKey: unknown;
}

// Scoped boundary for optional data (e.g. a sheet's preview query) so a failed
// Convex query degrades one component instead of the whole page.
export class QueryErrorBoundary extends Component<
  QueryErrorBoundaryProps,
  QueryErrorBoundaryState
> {
  state: QueryErrorBoundaryState = {
    error: null,
    resetKey: this.props.resetKey,
  };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  static getDerivedStateFromProps(
    props: QueryErrorBoundaryProps,
    state: QueryErrorBoundaryState,
  ) {
    if (props.resetKey !== state.resetKey) {
      return { error: null, resetKey: props.resetKey };
    }
    return null;
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("Query failed", error, info);
    }
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      const { fallback } = this.props;
      return typeof fallback === "function" ? fallback(this.reset) : fallback;
    }
    return this.props.children;
  }
}
