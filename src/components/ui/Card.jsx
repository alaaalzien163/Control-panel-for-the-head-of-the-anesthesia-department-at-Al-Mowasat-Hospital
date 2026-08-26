import React from 'react';

/**
 * حاوية بيضاء موحّدة (بطاقة) مع إمكانية إضافة شريط عنوان.
 *
 * variant: 'surface' = rounded-xl + border-gray-100  (النمط الأكثر شيوعاً)
 *          'panel'   = rounded-3xl + border-gray-50  (بطاقات الصفحات الكبيرة)
 */
const VARIANTS = {
    surface: 'rounded-xl border-gray-100 dark:border-gray-700',
    panel: 'rounded-3xl border-gray-50 dark:border-gray-700',
};

const PADDINGS = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
    xl: 'p-8',
    '2xl': 'p-10',
    '3xl': 'p-12',
};

const HEADER_VARIANTS = {
    // شريط بلون الهوية (يُستخدم في مديري المستشفيات والحالات الطبية)
    brand: {
        bar: 'bg-[#5D8E74] dark:bg-green-600 p-3 text-white',
        title: 'text-xs font-bold',
        icon: '',
    },
    // شريط رمادي فاتح (يُستخدم أعلى جداول الطلاب)
    neutral: {
        bar: 'p-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700',
        title: 'text-sm font-bold text-[#3D4B63] dark:text-gray-100',
        icon: 'text-[#5D8E74] dark:text-green-400',
    },
};

const Card = ({
    variant = 'surface',
    padding = 'none',
    title,
    icon: Icon,
    iconSize = 16,
    headerVariant = 'brand',
    headerAction,
    className = '',
    children,
    ...rest
}) => {
    const header = HEADER_VARIANTS[headerVariant] || HEADER_VARIANTS.brand;
    const shell = VARIANTS[variant] || VARIANTS.surface;
    const pad = PADDINGS[padding] ?? '';

    return (
        <div
            className={`bg-white dark:bg-gray-800 shadow-sm border ${shell} ${title ? 'overflow-hidden' : ''} ${pad} ${className}`}
            {...rest}
        >
            {title && (
                <div className={`flex items-center gap-2 ${headerAction ? 'justify-between' : ''} ${header.bar}`}>
                    <div className="flex items-center gap-2">
                        {Icon && <Icon size={iconSize} className={header.icon} />}
                        <h3 className={header.title}>{title}</h3>
                    </div>
                    {headerAction}
                </div>
            )}
            {children}
        </div>
    );
};

export default Card;
