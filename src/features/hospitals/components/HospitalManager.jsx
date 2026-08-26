import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Plus, Hospital, X, Loader2 } from 'lucide-react';

const HospitalManager = () => {
    const { t, i18n } = useTranslation();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchHospitals = useCallback(async () => {
        const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get('https://anesthesia-gate.com/api/hospitals', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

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

            {/* قسم الزر - الآن يظهر في الأعلى مفرداً
            <div className="flex justify-start">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-[#5D8E74] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#4a735d] transition-all shadow-sm flex items-center gap-2"
                >
                    <Plus size={14} />
                    إضافة مشفى جديد
                </button>
            </div> */}

            {/* قسم الجدول - الآن يظهر تحت الزر مباشرة */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col">
                <div className="bg-[#5D8E74] dark:bg-green-600 p-3 flex items-center gap-2 text-white">
                    <Hospital size={16} />
                    <h3 className="text-xs font-bold">{t('hospitals.table_title')}</h3>
                </div>

                {/* إضافة تمرير عمودي للجدول مع ارتفاع محدد */}
                <div className="overflow-y-auto max-h-[400px] min-h-[150px]">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-10 gap-3">
                            <Loader2 className="animate-spin text-[#5D8E74] dark:text-green-400" size={24} />
                            <p className="text-xs text-gray-400 dark:text-gray-500">{t('hospitals.loading')}</p>
                        </div>
                    ) : error ? (
                        <div className="p-10 text-center text-red-500 dark:text-red-400 text-xs font-bold">{error}</div>
                    ) : (
                        <table className="w-full text-right text-[11px] relative">
                            {/* جعل رأس الجدول ثابتاً أثناء التمرير */}
                            <thead className="bg-gray-50 dark:bg-gray-700/50 sticky top-0 z-10 shadow-sm">
                                <tr className="text-[#3D4B63] dark:text-gray-100 font-bold border-b border-gray-100 dark:border-gray-700">
                                    <th className="p-3 w-20 text-center">{t('stages.id')}</th>
                                    <th className="p-3">{t('hospitals.hospital_name')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                {hospitals.length > 0 ? (
                                    hospitals.map((h) => (
                                        <tr key={h.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                            <td className="p-3 text-center text-gray-400 dark:text-gray-500 font-mono">#{h.id}</td>
                                            <td className="p-3 text-[#3D4B63] dark:text-gray-100 font-medium">{h.name}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="text-center p-10 text-gray-400 dark:text-gray-500 text-xs">
                                            {t('hospitals.no_hospitals')}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-sm shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
                        <div className="p-4 border-b flex justify-between items-center bg-gray-50 dark:bg-gray-700/50">
                            <div className="flex items-center gap-2 text-[#5D8E74] dark:text-green-400">
                                <Hospital size={18} />
                                <h4 className="font-bold text-sm text-[#3D4B63] dark:text-gray-100">{t('hospitals.add_modal_title')}</h4>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="hover:bg-gray-200 dark:hover:bg-gray-600 p-1 rounded-full transition-colors">
                                <X size={18} className="text-gray-500 dark:text-gray-400" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="text-[10px] text-gray-400 dark:text-gray-500 block mb-1.5 mr-1">{t('hospitals.facility_name')}</label>
                                <input
                                    type="text"
                                    placeholder={t('hospitals.name_placeholder')}
                                    className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg text-xs outline-none focus:ring-2 focus:ring-[#5D8E74]/20 focus:border-[#5D8E74] dark:focus:ring-green-600/20 dark:focus:border-green-600 transition-all dark:text-gray-100 dark:bg-gray-700"
                                />
                            </div>
                            <button className="w-full bg-[#5D8E74] dark:bg-green-600 text-white py-2.5 rounded-lg text-xs font-bold hover:bg-[#4a735d] dark:hover:bg-green-700 shadow-md shadow-[#5D8E74]/20 dark:shadow-green-600/20 transition-all">
                                {t('hospitals.save')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HospitalManager;
