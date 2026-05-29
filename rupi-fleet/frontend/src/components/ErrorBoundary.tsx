import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(err: unknown): State {
    return {
      hasError: true,
      message: err instanceof Error ? err.message : "Unexpected error",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-box">
          <strong>Algo deu errado:</strong> {this.state.message}
        </div>
      );
    }
    return this.props.children;
  }
}
