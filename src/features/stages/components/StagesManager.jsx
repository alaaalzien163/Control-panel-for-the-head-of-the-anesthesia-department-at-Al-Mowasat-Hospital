import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Plus, Stethoscope, X, Loader2, Hash } from 'lucide-react';

const StagesManager = () => {
    const { t, i18n } = useTranslation();
    // const [isModalOpen, setIsModalOpen] = useState(false);
    const [medicalStates, setMedicalStates] = useState([]); // تخزين الحالات الطبية
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // دالة جلب البيانات من الـ API
    const fetchMedicalStates = useCallback(async () => {
        const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
        setIsLoading(true);

        try {
            // ... داخل دالة fetchMedicalStates
            // ... داخل دالة fetchMedicalStates
            const response = await axios.get('https://anesthesia-gate.com/api/medical_categories', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                }
            });

            // التعديل هنا:
            if (response.data && response.data.data && response.data.data.medicalCategories) {
                // نقوم باستخراج كافة الحالات من جميع الفئات ودمجها في مصفوفة واحدة
                const allStates = response.data.data.medicalCategories.flatMap(category => category.medical_states || []);

                setMedicalStates(allStates);
            } else {
                setMedicalStates([]);
            }
            // ... 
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
            {/* <div className="flex justify-start">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-[#5D8E74] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#4a735d] transition-all shadow-sm flex items-center gap-2"
                >
                    <Plus size={14} />
                    إضافة ستاح جديد
                </button>
            </div> */}

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="bg-[#5D8E74] dark:bg-green-600 p-3 flex items-center gap-2 text-white">
                    <Stethoscope size={16} />
                    <h3 className="text-xs font-bold">{t('stages.medical_categories')}</h3>
                </div>

                {/* الحاوية الرئيسية للجدول مع خاصية التمرير */}
                <div className="overflow-x-auto max-h-[250px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center p-10 gap-3">
                            <Loader2 className="animate-spin text-[#5D8E74] dark:text-green-400" size={24} />
                            <span className="text-xs text-gray-400 dark:text-gray-500">{t('stages.loading_stages')}</span>
                        </div>
                    ) : error ? (
                        <div className="p-10 text-center text-red-500 dark:text-red-400 text-xs font-bold">
                            {error}
                        </div>
                    ) : (
                        <table className="w-full text-right text-[11px] relative">
                            {/* جعل الهيدر ثابتاً عند التمرير sticky */}
                            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700 sticky top-0 z-10 shadow-sm">
                                <tr className="text-[#3D4B63] dark:text-gray-100 font-bold">
                                    <th className="p-3 w-16 text-center">{t('stages.id')}</th>
                                    <th className="p-3">{t('stages.stage_name')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                {medicalStates.length > 0 ? (
                                    medicalStates.map((state) => (
                                        <tr key={state.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                            <td className="p-3 text-center text-gray-400 dark:text-gray-500 font-mono">#{state.id}</td>
                                            <td className="p-3 text-[#3D4B63] dark:text-gray-100 font-medium">{state.name}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="p-10 text-center text-gray-400 dark:text-gray-500">{t('stages.no_data')}</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* النافذة المنبثقة لإضافة ستاج */}
            {/* {isModalOpen && (
                <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl w-full max-w-sm shadow-xl overflow-hidden">
                        <div className="p-3 border-b flex justify-between items-center bg-gray-50">
                            <h4 className="font-bold text-sm text-[#3D4B63]">إضافة مرحلة طبية جديدة</h4>
                            <button onClick={() => setIsModalOpen(false)}><X size={16} className="text-gray-500" /></button>
                        </div>
                        <div className="p-4 space-y-3">
                            <label className="text-[10px] text-gray-400 block mb-1">اختر نوع التخدير المرتبط</label>
                            <select className="w-full p-2 border rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#5D8E74]">
                                <option>تخدير عام</option>
                                <option>تخدير موضعي</option>
                                <option>إفاقة</option>
                            </select>
                            <input type="text" placeholder="اسم الإجراء الطبي الجديد" className="w-full p-2 border rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#5D8E74]" />
                            <button className="w-full bg-[#5D8E74] text-white py-2 rounded-lg text-xs font-bold hover:bg-[#4a735d]">حفظ وإضافة</button>
                        </div>
                    </div>
                </div>
            )} */}
        </div>
    );
};

export default StagesManager;
