import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';

/**
 * نافذة منبثقة موحّدة.
 *
 * headerVariant: 'gray' = شريط رمادي فاتح | 'mint' = شريط بلون الهوية الفاتح
 * size: 'sm' = max-w-sm | 'lg' = max-w-lg
 * maxHeight: عند تمريره يصبح جسم النافذة قابلاً للتمرير عمودياً.
 */
const SIZES = {
    sm: 'max-w-sm',
    lg: 'max-w-lg',
};

const HEADERS = {
    gray: 'bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700',
    mint: 'bg-[#E9F3ED] dark:bg-green-900/30 border-b border-emerald-100 dark:border-gray-700',
};

const BORDERS = {
    gray: 'border-gray-100 dark:border-gray-700',
    mint: 'border-emerald-50 dark:border-gray-700',
};

// أسماء الأصناف مكتوبة كاملة لأن Tailwind لا يتعرف على الأصناف المُركّبة ديناميكياً
const RADII = {
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl',
};

const Modal = ({
    isOpen,
    onClose,
    title,
    eyebrow,
    icon: Icon,
    iconSize = 18,
    headerVariant = 'gray',
    size = 'lg',
    radius = 'xl',
    headerPadding = 'p-4',
    maxHeight,
    bodyClassName = 'p-4 space-y-4',
    banner,
    footer,
    footerClassName = 'p-3 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700 flex gap-2 justify-end',
    headerContent,
    headerLeading,
    closeIconSize = 16,
    closeDisabled = false,
    closeOnEscape = true,
    closeOnBackdrop = false,
    panelClassName = '',
    children,
}) => {
    const { i18n } = useTranslation();
    const canClose = Boolean(onClose) && !closeDisabled;

    // إغلاق بمفتاح Escape + منع تمرير الصفحة خلف النافذة
    useEffect(() => {
        if (!isOpen) return;

        const onKeyDown = (e) => {
            if (e.key === 'Escape' && closeOnEscape && canClose) onClose();
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen, closeOnEscape, canClose, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            dir={i18n.dir()}
            onClick={closeOnBackdrop && canClose ? onClose : undefined}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={typeof title === 'string' ? title : undefined}
                onClick={(e) => e.stopPropagation()}
                className={`bg-white dark:bg-gray-800 w-full ${SIZES[size] ?? SIZES.lg} ${RADII[radius] ?? RADII.xl} shadow-xl overflow-hidden border ${BORDERS[headerVariant] ?? BORDERS.gray} ${maxHeight ? 'flex flex-col' : ''} ${panelClassName}`}
                style={maxHeight ? { maxHeight } : undefined}
            >
                <div className={`flex justify-between items-center gap-3 ${headerPadding} ${HEADERS[headerVariant] ?? HEADERS.gray}`}>
                    {headerContent ?? (
                        <div className="flex items-center gap-2 min-w-0">
                            {headerLeading}
                            {Icon && <Icon size={iconSize} className="text-[#5D8E74] dark:text-green-400 flex-shrink-0" />}
                            <div className="min-w-0">
                                {eyebrow && (
                                    <p className="text-[10px] font-bold text-[#5D8E74] dark:text-green-400">{eyebrow}</p>
                                )}
                                {title && (
                                    <h4 className="text-sm font-bold text-[#3D4B63] dark:text-gray-100 truncate">{title}</h4>
                                )}
                            </div>
                        </div>
                    )}

                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={closeDisabled}
                            aria-label="Close"
                            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50 flex-shrink-0"
                        >
                            <X size={closeIconSize} />
                        </button>
                    )}
                </div>

                {banner}

                <div className={`${bodyClassName} ${maxHeight ? 'overflow-y-auto flex-1' : ''}`}>{children}</div>

                {footer && (
                    <div className={footerClassName}>
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Modal;
