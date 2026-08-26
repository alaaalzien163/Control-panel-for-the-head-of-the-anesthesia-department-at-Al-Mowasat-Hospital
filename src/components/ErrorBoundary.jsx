import React from 'react';

/**
 * Top-level error boundary. Catches render/lifecycle errors anywhere in the tree
 * and shows a recoverable fallback instead of a blank white screen.
 */
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Unhandled UI error:', error, errorInfo);
    }

    handleRetry = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div
                    role="alert"
                    className="min-h-screen flex items-center justify-center bg-[#e6f4eb] dark:bg-gray-900 p-4"
                >
                    <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-sm p-8 max-w-md w-full text-center">
                        <h1 className="text-lg font-bold text-[#3D4B63] dark:text-gray-100 mb-2">
                            Something went wrong
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
                            An unexpected error occurred while rendering this page. Reloading usually fixes it.
                        </p>
                        <button
                            type="button"
                            onClick={this.handleRetry}
                            className="bg-[#5D8E74] hover:bg-[#4a735d] dark:bg-green-600 dark:hover:bg-green-700 text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-colors"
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

export default ErrorBoundary;
