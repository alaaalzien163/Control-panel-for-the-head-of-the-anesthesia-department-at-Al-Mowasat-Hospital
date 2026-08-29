import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import BackButton from '../components/ui/BackButton';
import AddActivityForm from '../features/logbook/components/AddActivityForm';
import UpcomingSidebar from '../features/logbook/components/UpcomingSidebar';

const WorkshopsPage = () => {
    const { t } = useTranslation();
    // يزداد بعد كل إضافة ناجحة ليُعيد الشريط الجانبي جلب القائمة بدون تحديث الصفحة
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <div className="max-w-6xl mx-auto">
            <BackButton to="/dashboard" className="mb-3" />
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-[#3D4B63] dark:text-gray-100">{t('logbook.page_title')}</h2>
            </div>

            {/* المحتوى الرئيسي مقسم لعمودين كما في الصورة */}
            <div className="flex gap-8 items-start">
                <AddActivityForm onCreated={() => setRefreshKey((key) => key + 1)} />
                <UpcomingSidebar refreshKey={refreshKey} />
            </div>
        </div>
    );
};

export default WorkshopsPage;
