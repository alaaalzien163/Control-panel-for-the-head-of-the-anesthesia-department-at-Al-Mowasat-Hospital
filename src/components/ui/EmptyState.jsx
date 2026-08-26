import React from 'react';

/**
 * حالة "لا توجد بيانات" موحّدة.
 * تُستخدم منفردة داخل بطاقة، أو داخل صف جدول عبر مكوّن Table.
 */
const SIZES = {
    sm: { wrap: 'p-4', text: 'text-[10px]', icon: 20, iconColor: 'text-gray-300 dark:text-gray-500', gap: 'gap-1' },
    md: { wrap: 'p-8', text: 'text-xs font-medium', icon: 20, iconColor: 'text-gray-300 dark:text-gray-500', gap: 'gap-1.5' },
    lg: { wrap: 'p-12', text: 'text-sm font-medium', icon: 40, iconColor: 'text-gray-300 dark:text-gray-600', gap: 'gap-3' },
};

const EmptyState = ({ icon: Icon, message, size = 'md', iconSize, action, className = '' }) => {
    const s = SIZES[size] || SIZES.md;

    return (
        <div
            className={`flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500 ${s.wrap} ${s.gap} ${className}`}
        >
            {Icon && <Icon size={iconSize ?? s.icon} className={s.iconColor} />}
            {message && <p className={s.text}>{message}</p>}
            {action}
        </div>
    );
};

export default EmptyState;
