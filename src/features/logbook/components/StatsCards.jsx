import React from 'react';
import { useTranslation } from 'react-i18next';
import { GraduationCap, Stethoscope } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon }) => (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex justify-between items-start flex-1 min-w-[200px]">
        <div>
            <p className="text-gray-400 dark:text-gray-500 text-xs mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-[#3D4B63] dark:text-gray-100">{value}</h3>
        </div>
        <div className="w-8 h-8 bg-[#F0F4F2] dark:bg-green-900/30 rounded-full flex items-center justify-center text-[#5D8E74] dark:text-green-400">
            <Icon size={18} />
        </div>
    </div>
);

const StatsCards = () => {
    const { t } = useTranslation();
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <StatCard title={t('logbook.stats_active_students')} value="28" icon={GraduationCap} />
            <StatCard title={t('logbook.stats_daily_stages')} value="42" icon={Stethoscope} />
        </div>
    );
};

export default StatsCards;
