import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Calendar, MapPin, Loader2 } from 'lucide-react';

const UpcomingSidebar = () => {
    const { t, i18n } = useTranslation();
    const [workshops, setWorkshops] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWorkshops = async () => {
            const token = localStorage.getItem('adminToken');
            try {
                const response = await axios.get('https://anesthesia-gate.com/api/show/workshop', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });

                if (response.data.status === "success") {
                    // تخزين مصفوفة الورشات من السيرفر مرتبة من الأحدث إلى الأقدم
                    const list = response.data.data || [];
                    const sorted = [...list].sort((a, b) => {
                        const dateA = a.workshop_date ? new Date(a.workshop_date) : new Date(0);
                        const dateB = b.workshop_date ? new Date(b.workshop_date) : new Date(0);
                        return dateB - dateA;
                    });
                    setWorkshops(sorted);
                }
            } catch (error) {
                console.error("Error fetching workshops:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchWorkshops();
    }, []);

    return (
        <div className="w-64 flex flex-col gap-4" dir={i18n.dir()}>
            {/* كرت الإحصائية الصغيرة */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex justify-between items-center">
                <div className="text-right">
                    <p className="text-gray-400 dark:text-gray-500 text-[9px]">{t('logbook.sessions_label')}</p>
                    {loading ? (
                        <Loader2 className="animate-spin text-gray-300 dark:text-gray-500 mt-1" size={16} />
                    ) : (
                        <h4 className="text-xl font-bold text-[#3D4B63] dark:text-gray-100">{workshops.length}</h4>
                    )}
                    <p className="text-[#5D8E74] dark:text-green-400 text-[9px] font-medium">{t('logbook.total_activities')}</p>
                </div>
                <div className="w-8 h-8 bg-[#E9F3ED] dark:bg-green-900/30 rounded-md flex items-center justify-center text-[#5D8E74] dark:text-green-400">
                    <Calendar size={16} />
                </div>
            </div>

            {/* قائمة الأنشطة القادمة */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-indigo-50 dark:border-gray-700 p-4 flex-1 min-h-[300px] flex flex-col">
                <h3 className="text-[#3D4B63] dark:text-gray-100 font-bold text-sm mb-3">{t('logbook.upcoming_title')}</h3>

                <div className="flex-1 max-h-[400px] overflow-y-auto space-y-3 custom-scrollbar">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500 gap-2 py-10">
                            <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={20} />
                            <span className="text-[11px]">{t('logbook.loading_activities')}</span>
                        </div>
                    ) : workshops.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500 py-10 text-center">
                            <p className="text-[11px]">{t('logbook.no_upcoming')}</p>
                        </div>
                    ) : (
                        workshops.map((workshop) => (
                            <div
                                key={workshop.id}
                                className="p-3 bg-gradient-to-r from-gray-50 to-white dark:from-gray-700/50 dark:to-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 text-right hover:border-emerald-100 dark:hover:border-green-700 transition-all shadow-sm"
                            >
                                {/* عنوان الورشة */}
                                <h4 className="text-xs font-bold text-[#3D4B63] dark:text-gray-100 mb-1.5 line-clamp-1">
                                    {workshop.title}
                                </h4>

                                {/* تفاصيل المكان والتاريخ */}
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 text-[10px]">
                                        <MapPin size={12} className="text-[#5D8E74] dark:text-green-400 shrink-0" />
                                        <span className="truncate">{workshop.worksop_palce}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-gray-400 dark:text-gray-500 text-[9px]">
                                        <Calendar size={12} className="shrink-0" />
                                        <span>{workshop.workshop_date}</span>
                                    </div>
                                </div>

                                {/* الوصف المصغر */}
                                {workshop.description && (
                                    <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-2 bg-gray-50/50 dark:bg-gray-700/30 p-1 rounded border-dashed border border-gray-100 dark:border-gray-600 line-clamp-2">
                                        {workshop.description}
                                    </p>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default UpcomingSidebar;
