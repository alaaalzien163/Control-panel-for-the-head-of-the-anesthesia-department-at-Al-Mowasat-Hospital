import React from 'react';
import { useTranslation } from 'react-i18next';
import BackButton from '../components/ui/BackButton';
import ActivityTable from '../features/logbook/components/ActivityTable';
const HodDashboard = () => {
    const { t } = useTranslation();
    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <BackButton to="/dashboard" className="mb-2" />
            <div className="p-6 rounded-lg shadow center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{t('dashboard.title')}</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">{t('dashboard.subtitle')}</p>
            </div>
            {/* قسم الإحصائيات العلوي */}
            {/* <StatsCards /> */}
            {/* شريط البحث والفلاتر */}
            {/* <FilterBar /> */}
            {/* جدول عرض الأنشطة والبيانات */}
            <ActivityTable />
        </div>
    );
};
export default HodDashboard;
