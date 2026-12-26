import React from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from './Button';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    // Keep console logging lightweight for diagnostics without exposing technical stack to visitors
    console.error('FIDIPA UI recovery boundary triggered:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-[65vh] max-w-[1200px] items-center justify-center border-x border-border/80 px-5 py-20 sm:px-8">
          <div className="max-w-md rounded-lg border border-border bg-background p-7 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
              Something went wrong
            </p>
            <h1 className="mt-2 font-serif text-3xl font-normal text-foreground">
              We hit an unexpected pause.
            </h1>
            <p className="mt-2.5 text-[14px] leading-relaxed text-muted-foreground">
              Please refresh the page or return to the homepage to continue exploring FIDIPA.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => window.location.reload()}
              >
                <RotateCcw className="h-4 w-4" />
                <span>Refresh page</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => {
                  this.setState({ hasError: false });
                  window.location.hash = '#/';
                }}
              >
                <span>Go to Overview</span>
              </Button>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
