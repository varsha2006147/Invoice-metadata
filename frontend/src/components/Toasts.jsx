import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export function Toasts({ toasts, onDismiss }) {
    return (
        <div className="fixed bottom-0 right-0 p-6 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none">
            {toasts.map(toast => (
                <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
            ))}
        </div>
    );
}

function ToastItem({ toast, onDismiss }) {
    useEffect(() => {
        if (toast.duration) {
            const timer = setTimeout(() => {
                onDismiss(toast.id);
            }, toast.duration);
            return () => clearTimeout(timer);
        }
    }, [toast, onDismiss]);

    const styles = {
        success: 'bg-white border-green-100 text-green-800 shadow-lg',
        error: 'bg-white border-red-100 text-red-800 shadow-lg',
        info: 'bg-white border-blue-100 text-blue-800 shadow-lg',
    };

    const icons = {
        success: <CheckCircle className="h-5 w-5 text-green-500" />,
        error: <AlertCircle className="h-5 w-5 text-red-500" />,
        info: <Info className="h-5 w-5 text-blue-500" />,
    };

    return (
        <div className={`pointer-events-auto flex items-start gap-3 p-4 rounded-lg border transition-all animate-in slide-in-from-right-full ${styles[toast.type] || styles.info}`}>
            <div className="shrink-0 mt-0.5">
                {icons[toast.type] || icons.info}
            </div>

            <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold">{toast.title}</h4>
                {toast.description && (
                    <p className="text-sm opacity-90 mt-1">{toast.description}</p>
                )}
            </div>

            <button
                onClick={() => onDismiss(toast.id)}
                className="text-current opacity-50 hover:opacity-100 transition-opacity p-1"
            >
                <X className="h-4 w-4" />
            </button>
        </div>
    );
}
