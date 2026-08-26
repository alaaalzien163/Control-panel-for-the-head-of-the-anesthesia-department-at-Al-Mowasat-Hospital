import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Search, Filter, MapPin, Loader2, ArrowLeftRight } from 'lucide-react';

const ShiftAttendanceTable = () => {
    const { t, i18n } = useTranslation();
    const [attendances, setAttendances] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchShifts = async () => {
            const token = localStorage.getItem('adminToken');
            try {
                const response = await axios.get('https://anesthesia-gate.com/api/student/show/shift', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });
                
                // جلب مصفوفة البيانات من الـ API
                const shiftData = response.data.data || [];
                setAttendances(shiftData);
            } catch (error) {
                console.error("خطأ في جلب بيانات الورديات والحضور:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchShifts();
    }, []);

    // دالة مساعدة لتنسيق الوقت القادم من السيرفر (ISO string) ليصبح بصيغة مقروءة ص/م
    const formatTime = (isoString) => {
        try {
            const date = new Date(isoString);
            return date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true });
        } catch {
            return t('shifts.default_location');
        }
    };

    // دالة مساعدة لتنسيق التاريخ لهيدر الجدول بناءً على أول سجل متاح
    const formatDateHeader = (isoString) => {
        try {
            const date = new Date(isoString);
            return date.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        } catch {
            return t('shifts.today_records');
        }
    };

    // فلترة الطلاب محلياً عند الكتابة في خانة البحث
    const filteredAttendances = attendances.filter(item => {
        const studentLabel = t('shifts.student_number', { id: item.student_id });
        const studentName = item.student?.user?.Full_name || '';
        const swapLabel = item.swapped_with_student || '';
        const note = item.location_note || '';
        const query = searchTerm.toLowerCase();
        return (
            studentName.toLowerCase().includes(query) ||
            studentLabel.includes(searchTerm) || 
            swapLabel.toLowerCase().includes(query) ||
            note.includes(searchTerm)
        );
    });

    return (
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-50 dark:border-gray-700 flex-1 overflow-hidden" dir={i18n.dir()}>
            {/* هيدر الجدول والبحث */}
            <div className="p-6 border-b border-gray-50 dark:border-gray-700 flex justify-between items-center bg-[#FBFDFA] dark:bg-gray-700/30">
                <div>
                    <h3 className="text-[#3D4B63] dark:text-gray-100 font-bold text-sm">{t('shifts.daily_attendance')}</h3>
                    <p className="text-gray-400 dark:text-gray-500 text-[10px]">
                        {attendances.length > 0 ? formatDateHeader(attendances[0].created_at) : t('shifts.loading_records')}
                    </p>
                </div>
                <div className="flex gap-2">
                    <div className="relative">
                        <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-500" />
                        <input 
                            type="text" 
                            placeholder={t('shifts.search_placeholder')} 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pr-9 pl-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600 rounded-xl text-xs outline-none focus:ring-1 focus:ring-emerald-200 dark:focus:ring-green-600 w-52 dark:text-gray-100" 
                        />
                    </div>
                    <button className="p-2 border border-gray-100 dark:border-gray-600 rounded-xl text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <Filter size={18} />
                    </button>
                </div>
            </div>

            <table className="w-full text-right border-collapse">
                <thead>
                    <tr className="text-gray-400 dark:text-gray-500 text-[10px] font-bold border-b border-gray-50 dark:border-gray-700">
                        <th className="p-4">{t('shifts.student_hospital')}</th>
                        <th className="p-4 text-center">{t('shifts.swap_status')}</th>
                        <th className="p-4 text-center">{t('shifts.gps_login')}</th>
                        <th className="p-4 text-center">{t('shifts.distance')}</th>
                        <th className="p-4 text-center">{t('shifts.location_note')}</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                    {isLoading ? (
                        <tr>
<td colSpan="5" className="p-12 text-center text-gray-400 dark:text-gray-500 text-xs">
                                    <div className="flex justify-center items-center gap-2">
                                        <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={20} />
                                        {t('shifts.loading')}
                                    </div>
                                </td>
                        </tr>
                    ) : filteredAttendances.length === 0 ? (
                        <tr>
                            <td colSpan="5" className="p-12 text-center text-gray-400 dark:text-gray-500 text-xs font-medium">
                                {t('shifts.no_records')}
                            </td>
                        </tr>
                    ) : (
                        filteredAttendances.map((item) => {
                            return (
                                <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                    {/* الطالب والوحدة المعين بها */}
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            {item.student?.photo && item.student.photo !== "wery" ? (
                                                <img
                                                    src={item.student.photo}
                                                    className="w-10 h-10 rounded-full border border-emerald-50 dark:border-gray-600 object-cover"
                                                    alt=""
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-[#E9F3ED] dark:bg-green-900/30 flex items-center justify-center text-[#5D8E74] dark:text-green-400 text-xs font-bold border border-emerald-50 dark:border-gray-600">
                                                    {(item.student?.user?.Full_name || t('shifts.student_number', { id: item.student_id })).charAt(0)}
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{item.student?.user?.Full_name || t('shifts.student_number', { id: item.student_id })}</p>
                                                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">
                                                    {item.hospital?.name || t('shifts.hospital_number', { id: item.hospital_id })}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    {/* حالة تبديل الوردية */}
                                    <td className="p-4 text-center text-xs font-medium">
                                        {item.is_swapped === "1" ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-md text-[10px] font-bold border border-blue-100 dark:border-blue-800">
                                                <ArrowLeftRight size={10} /> {t('shifts.swapped_with', { name: item.swapped_with_student })}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400 dark:text-gray-500 text-[10px]">{t('shifts.primary_shift')}</span>
                                        )}
                                    </td>

                                    {/* وقت الـ Check-In الفعلي */}
                                    <td className="p-4 text-center text-xs font-bold text-[#3A7057] dark:text-green-400">
                                        <div className="flex items-center justify-center gap-1 font-mono">
                                            <MapPin size={12} className="text-[#3A7057] dark:text-green-400" /> 
                                            {formatTime(item.created_at)}
                                        </div>
                                    </td>

                                    {/* المسافة */}
                                    <td className="p-4 text-center">
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-md text-[10px] font-bold font-mono border border-blue-100 dark:border-blue-800">
                                            {item.distance !== undefined && item.distance !== null ? `${item.distance} km` : '—'}
                                        </span>
                                    </td>

                                    {/* ملاحظة الموقع */}
                                    <td className="p-4 text-center">
                                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 rounded-md text-[10px] font-medium border border-gray-100 dark:border-gray-600">
                                            {item.location_note || t('shifts.default_location')}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })
                    )}
                </tbody>
            </table>
            {/* شريط الإجمالي بالأسفل */}
            <div className="w-full py-3 bg-[#FBFDFA] dark:bg-gray-700/30 text-[#3A7057] dark:text-green-400 text-xs font-bold border-t border-gray-50 dark:border-gray-700 text-center">
                {t('shifts.total_records', { count: filteredAttendances.length })}
            </div>
        </div>
    );
};

export default ShiftAttendanceTable;
