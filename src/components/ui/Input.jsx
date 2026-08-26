import React from 'react';
import { useTranslation } from 'react-i18next';

const Input = ({ label, icon: Icon, type = "text", placeholder, ...props }) => {
    const { i18n } = useTranslation();
    return (
        <div className="flex flex-col gap-1.5 w-full text-right" dir={i18n.dir()}>
            {label && <label className="text-xs font-bold text-gray-700 dark:text-gray-300">{label}</label>}
            <div className="relative flex items-center">
                {Icon && (
                    <div className="absolute ltr:left-2.5 rtl:right-2.5 text-gray-400 dark:text-gray-500">
                        <Icon size={14} />
                    </div>
                )}
                <input
                    type={type}
                    placeholder={placeholder}
                    className="w-full p-2 ltr:pl-8 rtl:pr-8 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#3D4B63] dark:text-gray-100 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-600 dark:focus:ring-green-500 transition-all text-right text-xs"
                    {...props}
                />
            </div>
        </div>
    );
};

export default Input;