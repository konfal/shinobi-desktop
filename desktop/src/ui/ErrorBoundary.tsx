import { Component, type ErrorInfo, type ReactNode } from 'react';

import { Button } from './Button';
import { ErrorState } from './States';

interface Props { children: ReactNode; /** Changing this (e.g. the route) clears the error. */ resetKey?: string }
interface State { error: Error | null }

/** Contains a render error to one page or panel; the shell and navigation keep working. */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[SHINOBI] render error', error, info.componentStack);
  }

  override componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  override render() {
    if (this.state.error) {
      return <ErrorState detail={this.state.error.message} action={<Button variant="ghost" icon="undo" onClick={() => this.setState({ error: null })}>Try again</Button>} />;
    }
    return this.props.children;
  }
}
