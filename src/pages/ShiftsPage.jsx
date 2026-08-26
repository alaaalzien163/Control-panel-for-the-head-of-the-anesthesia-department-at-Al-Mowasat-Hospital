import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Users, Calendar as CalendarIcon, QrCode, Loader2 } from 'lucide-react';
import BackButton from '../components/ui/BackButton';
import ShiftAttendanceTable from '../features/shifts/components/ShiftAttendanceTable';
// 1. استيراد المكون الذي أنشأناه
import ShiftQRGenerator from '../components/ui/ShiftQRGenerator';

const ShiftsPage = () => {
    const { t, i18n } = useTranslation();
    const [shiftsCount, setShiftsCount] = useState(null);

    useEffect(() => {
        const fetchShiftsCount = async () => {
            const token = localStorage.getItem('adminToken');
            try {
                const response = await axios.get('https://anesthesia-gate.com/api/student/show/shift', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });
                const data = response.data?.data || [];
                setShiftsCount(data.length);
            } catch (error) {
                console.error("Error fetching shifts count:", error);
                setShiftsCount(0);
            }
        };
        fetchShiftsCount();
    }, []);

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-10" dir={i18n.dir()}>
            <BackButton to="/dashboard" className="mb-2" />
            {/* الهيدر الرئيسي */}
            <div className="text-right space-y-1">
                <h2 className="text-3xl font-bold text-[#3D4B63] dark:text-gray-100">{t('shifts.page_title')}</h2>
                <p className="text-gray-400 dark:text-gray-500 text-sm">{t('shifts.page_subtitle')}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                {/* القسم الرئيسي: جدول الحضور */}
                <div className="lg:col-span-3">
                    <ShiftAttendanceTable />
                </div>
                {/* العمود الجانبي */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-50 dark:border-gray-700 flex items-center justify-between">
                        <div className="text-right">
                            <p className="text-gray-400 dark:text-gray-500 text-[10px]">{t('shifts.active_shifts')}</p>
                            <h4 className="text-3xl font-bold text-[#3D4B63] dark:text-gray-100">
                                {shiftsCount !== null ? shiftsCount : <Loader2 className="animate-spin inline text-[#3A7057] dark:text-green-400" size={20} />}
                            </h4>
                        </div>
                        <div className="bg-emerald-50 dark:bg-green-900/30 p-3 rounded-xl text-[#3A7057] dark:text-green-400"><Users size={24} /></div>
                    </div>
                    
                </div>
            </div>
        </div>
    );
};

export default ShiftsPage;
