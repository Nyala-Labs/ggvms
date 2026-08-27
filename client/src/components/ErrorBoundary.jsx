import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="login-surface flex min-h-screen items-center justify-center p-6">
          <div className="card animate-pop w-full max-w-md p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl text-red-600 dark:bg-red-900/40 dark:text-red-300">
              ⚠️
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-stone-800 dark:text-white">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm text-stone-500 dark:text-zinc-400">
              An unexpected error occurred. Try refreshing the page.
            </p>
            <p className="mt-3 max-h-32 overflow-auto rounded-lg bg-stone-100 p-3 text-left text-xs text-stone-600 dark:bg-zinc-800 dark:text-zinc-400">
              {this.state.error.message}
            </p>
            <button
              onClick={() => {
                this.setState({ error: null });
                window.location.reload();
              }}
              className="btn btn-primary mt-6"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
