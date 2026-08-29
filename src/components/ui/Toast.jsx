import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, X } from 'lucide-react';

/**
 * حاوية الإشعارات المنبثقة الصغيرة (Toasts).
 * تُركّب مرة واحدة عبر ToastProvider، وتظهر أعلى كل شيء (z-[110])
 * لأن شاشة البداية z-[100] والنوافذ المنبثقة z-50.
 */
const TYPES = {
    success: {
        classes: 'bg-emerald-50 dark:bg-green-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-green-700',
        icon: CheckCircle,
    },
    error: {
        classes: 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 border-red-100 dark:border-red-800',
        icon: XCircle,
    },
};

const ToastContainer = ({ toasts = [], onDismiss }) => {
    const { i18n } = useTranslation();

    return (
        <div
            dir={i18n.dir()}
            aria-live="polite"
            aria-atomic="true"
            className="fixed bottom-4 end-4 z-[110] flex flex-col gap-2 pointer-events-none"
        >
            <AnimatePresence>
                {toasts.map((toast) => {
                    const variant = TYPES[toast.type] || TYPES.success;
                    const Icon = variant.icon;

                    return (
                        <motion.div
                            key={toast.id}
                            role="status"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 12 }}
                            transition={{ duration: 0.2, ease: 'easeInOut' }}
                            className={`pointer-events-auto flex items-center gap-2 max-w-xs p-4 rounded-xl border shadow-sm text-xs font-bold ${variant.classes}`}
                        >
                            <Icon size={16} className="flex-shrink-0" />
                            <span className="flex-1">{toast.message}</span>
                            {onDismiss && (
                                <button
                                    type="button"
                                    onClick={() => onDismiss(toast.id)}
                                    aria-label="Close"
                                    className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
};

export default ToastContainer;
