import React from 'react';
import { useTranslation } from 'react-i18next';
import BackButton from '../components/ui/BackButton';

const ReportsPage = () => {
    const { t, i18n } = useTranslation();
    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-10" dir={i18n.dir()}>
            <BackButton to="/dashboard" className="mb-2" />
            <div className="text-right space-y-1">
                <h2 className="text-3xl font-bold text-[#3D4B63] dark:text-gray-100">{t('reports.title')}</h2>
                <p className="text-gray-400 dark:text-gray-500 text-sm">{t('reports.subtitle')}</p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-50 dark:border-gray-700 flex flex-col items-center justify-center min-h-[400px] gap-4">
                <div className="w-16 h-16 bg-[#e6f4eb] dark:bg-green-900/30 rounded-2xl flex items-center justify-center">
                    <svg className="w-8 h-8 text-[#3A7057] dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <h3 className="text-xl font-bold text-[#3D4B63] dark:text-gray-100">{t('reports.building_title')}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-center max-w-md">{t('reports.building_description')}</p>
            </div>
        </div>
    );
};

export default ReportsPage;
