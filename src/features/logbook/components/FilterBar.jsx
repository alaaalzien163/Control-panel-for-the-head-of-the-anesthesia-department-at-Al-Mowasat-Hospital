import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search, ChevronDown } from 'lucide-react';

const FilterBar = () => {
    const { t } = useTranslation();
    return (
        <div className="bg-white dark:bg-gray-800 p-2 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-3 mb-4">
            {/* حقل البحث */}
            <div className="relative flex-1 max-w-md">
                <input
                    type="text"
                    placeholder={t('logbook.filter_search')}
                    className="w-full bg-[#F8FAF9] dark:bg-gray-700/50 pr-8 pl-3 py-1.5 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-600 dark:text-gray-100"
                />
                <Search className="absolute right-2.5 top-2 text-gray-400 dark:text-gray-500" size={16} />
            </div>

            {/* الفلاتر */}
            <div className="flex gap-2">
                <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-md text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <span>{t('logbook.filter_by_name')}</span>
                    <ChevronDown size={12} />
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-md text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <span>{t('logbook.filter_by_event')}</span>
                    <ChevronDown size={12} />
                </button>
            </div>

            {/* مسح الفلاتر */}
            <button className="text-emerald-600 dark:text-emerald-400 text-xs font-medium mr-auto hover:underline">
                {t('logbook.clear_filters')}
            </button>
        </div>
    );
};

export default FilterBar;
