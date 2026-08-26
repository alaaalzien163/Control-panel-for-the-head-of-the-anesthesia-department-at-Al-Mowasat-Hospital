import React from 'react';
import { useTranslation } from 'react-i18next';
import BackButton from '../components/ui/BackButton';
import ComplaintsTable from '../features/complaints/components/ComplaintsTable';

const ComplaintsPage = () => {
    const { t, i18n } = useTranslation();
    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-10" dir={i18n.dir()}>
            <BackButton to="/dashboard" className="mb-2" />
            {/* الهيدر الرئيسي */}
            <div className="text-right space-y-1">
                <h2 className="text-3xl font-bold text-[#3D4B63] dark:text-gray-100">{t('complaints.page_title')}</h2>
                <p className="text-gray-400 dark:text-gray-500 text-sm">{t('complaints.page_subtitle')}</p>
            </div>

            {/* المحتوى الرئيسي */}
            <div className="grid grid-cols-1 gap-8 items-start">
                <div className="w-full">
                    <ComplaintsTable />
                </div>
            </div>
        </div>
    );
};

export default ComplaintsPage;
