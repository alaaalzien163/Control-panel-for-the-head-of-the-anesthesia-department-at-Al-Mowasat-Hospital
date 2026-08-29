import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { ToastContext } from './toastContext';
import ToastContainer from '../components/ui/Toast';

const DEFAULT_DURATION = 3000;

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);
    const timers = useRef(new Map());
    const lastId = useRef(0);

    const dismissToast = useCallback((id) => {
        const timer = timers.current.get(id);
        if (timer) {
            clearTimeout(timer);
            timers.current.delete(id);
        }
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const showToast = useCallback((message, type = 'success', duration = DEFAULT_DURATION) => {
        if (!message) return null;

        lastId.current += 1;
        const id = lastId.current;

        setToasts((prev) => [...prev, { id, message, type }]);
        timers.current.set(id, setTimeout(() => dismissToast(id), duration));

        return id;
    }, [dismissToast]);

    // تنظيف أي مؤقتات معلّقة عند إزالة المزوّد
    useEffect(() => {
        const pending = timers.current;
        return () => {
            pending.forEach((timer) => clearTimeout(timer));
            pending.clear();
        };
    }, []);

    const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

    return (
        <ToastContext.Provider value={value}>
            {children}
            <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        </ToastContext.Provider>
    );
};
