import React from 'react';

const Button = ({ children, icon: Icon, className: externalClassName, ...props }) => {
    return (
        <button
            {...props}
            className={`w-full bg-[#5D8E74] hover:bg-[#4a735d] dark:bg-green-600 dark:hover:bg-green-700 text-white py-2 px-4 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm ${externalClassName || ''}`}
        >
            {Icon && <Icon size={16} />}
            {children}
        </button>
    );
};

export default Button;