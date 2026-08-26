import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../../services/api';
import { Stethoscope } from 'lucide-react';
import Card from '../../../components/ui/Card';
import Table from '../../../components/ui/Table';

const StateManager = () => {
    const { t, i18n } = useTranslation();
    const [medicalStates, setMedicalStates] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // دالة جلب البيانات من الـ API
    const fetchMedicalStates = useCallback(async () => {
        setIsLoading(true);

        try {
            const response = await api.get('/medical_states');

            // سطر مهم جداً للفحص:
            if (response.data && response.data.data && response.data.data.medical_states) {
                setMedicalStates(response.data.data.medical_states);
            } else {
                setMedicalStates([]);
            }
        } catch (err) {
            console.error("Fetch error:", err.response?.data || err.message);
            setError(t('stages.fetch_error'));
        } finally {
            setIsLoading(false);
        }
    }, [t]);

    useEffect(() => {
        fetchMedicalStates();
    }, [fetchMedicalStates]);

    return (
        <div className="flex flex-col gap-4" dir={i18n.dir()}>
            <Card title={t('stages.medical_states')} icon={Stethoscope}>
                {/* الحاوية الرئيسية للجدول مع خاصية التمرير */}
                <Table
                    columns={[
                        { header: t('stages.id'), align: 'center', width: 'w-16' },
                        { header: t('stages.name') },
                    ]}
                    rows={medicalStates}
                    renderCells={(state) => (
                        <>
                            <td className="p-3 text-center text-gray-400 dark:text-gray-500 font-mono">#{state.id}</td>
                            <td className="p-3 text-[#3D4B63] dark:text-gray-100 font-medium">{state.name}</td>
                        </>
                    )}
                    loading={isLoading}
                    loadingMessage={t('stages.loading_states')}
                    error={error}
                    emptyMessage={t('stages.no_data')}
                    maxHeight="200px"
                    scrollX
                    headerTint="gray"
                    headerStyle="strong"
                    tableClassName="text-[11px]"
                    containerClassName="scrollbar-thin scrollbar-thumb-gray-200"
                />
            </Card>
        </div>
    );
};

export default StateManager;
