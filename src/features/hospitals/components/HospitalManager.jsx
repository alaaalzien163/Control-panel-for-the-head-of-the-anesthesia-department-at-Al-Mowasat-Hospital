import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../../services/api';
import { Hospital } from 'lucide-react';
import Card from '../../../components/ui/Card';
import Table from '../../../components/ui/Table';

const HospitalManager = () => {
    const { t, i18n } = useTranslation();
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchHospitals = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await api.get('/hospitals');

            if (response.data.status) {
                setHospitals(response.data.data.hospitals);
            }
        } catch (err) {
            console.error("خطأ في جلب المستشفيات:", err);
            setError(t('hospitals.fetch_error'));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => {
        fetchHospitals();
    }, [fetchHospitals]);

    return (
        <div className="flex flex-col gap-4 w-full" dir={i18n.dir()}>
            {/* قسم الجدول مع شريط عنوان بلون الهوية */}
            <Card title={t('hospitals.table_title')} icon={Hospital} className="flex flex-col">
                {/* إضافة تمرير عمودي للجدول مع ارتفاع محدد */}
                <Table
                    columns={[
                        { header: t('stages.id'), align: 'center', width: 'w-20' },
                        { header: t('hospitals.hospital_name') },
                    ]}
                    rows={hospitals}
                    renderCells={(h) => (
                        <>
                            <td className="p-3 text-center text-gray-400 dark:text-gray-500 font-mono">#{h.id}</td>
                            <td className="p-3 text-[#3D4B63] dark:text-gray-100 font-medium">{h.name}</td>
                        </>
                    )}
                    loading={loading}
                    loadingMessage={t('hospitals.loading')}
                    error={error}
                    emptyMessage={t('hospitals.no_hospitals')}
                    maxHeight="400px"
                    minHeight="150px"
                    headerTint="gray"
                    headerStyle="strong"
                    tableClassName="text-[11px]"
                />
            </Card>
        </div>
    );
};

export default HospitalManager;
