import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('YOUNIQUE VASTRA UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF8ED] text-[#292323] flex items-center justify-center p-6">
          <div className="max-w-md w-full border border-[#C5A253] bg-[#FFFDF9] p-8 text-center space-y-4">
            <h1 className="font-serif-display text-3xl font-semibold text-[#800020]">
              YOUNIQUE VASTRA
            </h1>
            <p className="text-sm text-[#292323]/80">
              Something interrupted the page display. Reload to restore the storefront.
            </p>
            <p className="text-xs text-[#5C1020] font-mono-tabular break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-[#800020] px-6 py-2.5 text-xs font-medium text-[#FFF8ED] hover:bg-[#5C1020]"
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

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
