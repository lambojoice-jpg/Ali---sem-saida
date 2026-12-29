import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  declare props: ErrorBoundaryProps;
  state: ErrorBoundaryState = { hasError: false };
  declare setState: (
    nextState:
      | ErrorBoundaryState
      | Partial<ErrorBoundaryState>
      | ((prev: ErrorBoundaryState) => Partial<ErrorBoundaryState> | null)
  ) => void;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('[APP_ERROR_BOUNDARY]', error);
  }

  private handleReload = () => {
    try {
      window.location.reload();
    } catch {
      this.setState({ hasError: false });
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF] px-6 text-center">
          <div className="max-w-sm w-full space-y-4">
            <h1 className="text-lg font-black text-[#70375E]">
              Algo correu mal ao abrir a página
            </h1>
            <p className="text-sm text-gray-600">
              Recarregue para continuar a ver os produtos atualizados da loja.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-6 py-3 rounded-xl bg-[#70375E] hover:bg-[#5A2548] text-white text-sm font-bold active:scale-95 transition"
            >
              Recarregar loja
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
