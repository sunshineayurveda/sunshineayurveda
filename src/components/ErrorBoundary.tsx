import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#fffcf6] p-6 text-[#143f34]">
          <div className="max-w-md rounded-2xl border border-[#e3d3b2] bg-white p-6 text-center">
            <h1 className="font-display text-xl font-bold text-[#143f34]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#4f675b]">
              Please reload the page to restore Sunshine Ayurveda Clinic.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#155340] px-5 py-2 text-sm font-semibold text-white hover:bg-[#103e32]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
