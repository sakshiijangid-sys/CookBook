import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare props: Readonly<ErrorBoundaryProps>;
  declare setState: (state: Partial<ErrorBoundaryState>) => void;
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(readable);
      if (parsed && typeof parsed.error === 'string') {
        readable = `${parsed.error}${parsed.path ? ` (${parsed.operationType} on ${parsed.path})` : ''}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, errorMessage: readable };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF4E8] topas-cream-grid flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border-[1.5px] border-[#1C1512] bg-[#FFFDF9] p-8 shadow-[6px_6px_0_#1C1512] space-y-5 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#F9EBE8] border-[1.5px] border-[#B82925] text-[#B82925] flex items-center justify-center mx-auto">
              <AlertTriangle size={22} />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-editorial text-2xl font-bold tracking-tight text-[#1C1512]">
                Something went wrong
              </h2>
              <p className="font-sans text-xs text-[#4B4039] leading-relaxed break-words">
                {this.state.errorMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 bg-[#B82925] hover:bg-[#1C1512] border-[1.5px] border-[#1C1512] text-[#FFFDF9] font-sans text-xs font-bold px-5 py-2.5 rounded-xl transition cursor-pointer shadow-[3px_3px_0_#1C1512]"
            >
              <RotateCcw size={13} />
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
