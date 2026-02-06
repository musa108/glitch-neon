import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('CRITICAL_RENDER_FAILURE:', error, errorInfo);
        (window as any).APP_CRASH_REPORT = { error, errorInfo };
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-black text-red-500 p-10 font-mono flex flex-col items-center justify-center text-center">
                    <div className="max-w-4xl w-full">
                        <h1 className="text-6xl font-black mb-8 animate-pulse text-red-600">CRITICAL_SYSTEM_FAILURE</h1>
                        <div className="glass bg-red-900/10 border-red-500/30 p-8 rounded-lg mb-8 text-left">
                            <p className="text-xl mb-4 text-red-400">An unexpected error has crashed the GLITCH protocol.</p>
                            <div className="space-y-4">
                                <div className="bg-black/60 p-4 border border-red-900/50">
                                    <span className="text-red-500 font-bold mr-2">[ERROR]:</span>
                                    <code className="text-white">{this.state.error?.message}</code>
                                </div>
                                {this.state.error?.stack && (
                                    <div className="bg-black/40 p-4 border border-red-900/20 text-[10px] max-h-48 overflow-auto">
                                        <pre className="text-red-300/60 leading-tight">
                                            {this.state.error.stack}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-12 py-4 bg-red-600 text-black font-black tracking-[0.4em] hover:bg-white transition-all transform hover:-translate-y-1 active:translate-y-0"
                        >
                            REBOOT_SYSTEM
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
