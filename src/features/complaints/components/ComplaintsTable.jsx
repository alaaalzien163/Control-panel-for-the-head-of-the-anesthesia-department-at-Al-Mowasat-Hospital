import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Search, Filter, MessageSquare, AlertCircle, Loader2, X, User, CalendarDays, Hash } from 'lucide-react';

const ComplaintsTable = () => {
    const { t, i18n } = useTranslation();
    const [complaints, setComplaints] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedComplaint, setSelectedComplaint] = useState(null);

    useEffect(() => {
        const fetchComplaints = async () => {
            const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
            try {
                const response = await axios.get('https://anesthesia-gate.com/api/student/complaints', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });
                if (Array.isArray(response.data.data)) {
                    setComplaints(response.data.data);
                }
            } catch (error) {
                console.error("Error fetching complaints:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchComplaints();
    }, []);

    // const getStatusStyle = (status) => {
    //     switch (status) {
    //         case 'محلولة': return 'bg-emerald-100 text-emerald-700';
    //         case 'قيد المراجعة': return 'bg-amber-100 text-amber-700';
    //         case 'مرفوضة': return 'bg-red-100 text-red-700';
    //         default: return 'bg-blue-100 text-blue-700';
    //     }
    // };
    const formatDateTime = (isoString) => {
        if (!isoString) return t('students.unspecified');
        return new Date(isoString).toLocaleString(i18n.language === 'ar' ? 'ar-SA' : 'en-US', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-50 dark:border-gray-700 overflow-hidden">
            {/* Header & Search */}
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-[#e6f4eb] dark:bg-green-900/30 p-2 rounded-xl text-[#3A7057] dark:text-green-400">
                        <MessageSquare size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-[#3D4B63] dark:text-gray-100">{t('complaints.table_title')}</h3>
                </div>
            </div>
            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-right align-middle">
                    <thead className="bg-[#fcfdfd] dark:bg-gray-700/30 text-gray-500 dark:text-gray-400 text-sm">
                        <tr>
                            <th className="py-4 px-6 font-medium">{t('complaints.student')}</th>
                            <th className="py-4 px-6 font-medium">{t('complaints.title')}</th>
                            <th className="py-4 px-6 font-medium">{t('complaints.description')}</th>
                            <th className="py-4 px-6 font-medium">{t('complaints.date')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                        {isLoading ? (
                            <tr>
                                <td colSpan="4" className="py-12 text-center">
                                    <div className="flex justify-center items-center gap-2 text-gray-400 dark:text-gray-500">
                                        <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={20} />
                                        {t('complaints.loading')}
                                    </div>
                                </td>
                            </tr>
                        ) : complaints.length > 0 ? (
                            complaints.map((complaint) => {
                                return (
                                    <tr key={complaint.id} onClick={() => setSelectedComplaint(complaint)} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group cursor-pointer">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                {complaint.student?.photo && complaint.student.photo !== "wery" ? (
                                                    <img src={complaint.student.photo} className="w-9 h-9 rounded-full object-cover" alt="" />
                                                ) : (
                                                    <div className="w-9 h-9 rounded-full bg-[#E9F3ED] dark:bg-green-900/30 flex items-center justify-center text-[#5D8E74] dark:text-green-400 text-xs font-bold">
                                                        {(complaint.student?.user?.Full_name || "#").charAt(0)}
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{complaint.student?.user?.Full_name || t('students.unspecified')}</p>
                                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">{complaint.student?.studentNumber || `#${complaint.student?.user_id || complaint.student_id}`}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-sm font-semibold text-[#3D4B63] dark:text-gray-100">{complaint.title}</td>
                                        <td className="py-4 px-6">
                                            <p className="text-sm text-gray-600 dark:text-gray-400 max-w-xs md:max-w-md truncate" title={complaint.description}>
                                                {complaint.description}
                                            </p>
                                        </td>
                                        <td className="py-4 px-6 text-sm text-gray-500 dark:text-gray-400">
                                            {complaint.created_at
                                                ? new Date(complaint.created_at).toLocaleDateString(i18n.language === 'ar' ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                                                : t('students.unspecified')}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="4" className="py-12 text-center">
                                    <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 gap-3">
                                        <AlertCircle size={40} className="text-gray-300 dark:text-gray-500" />
                                        <p>{t('complaints.no_results')}</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* نافذة تفاصيل الشكوى */}
            {selectedComplaint && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 max-w-lg w-full overflow-hidden flex flex-col max-h-[85vh]">
                        <div className="p-5 bg-gray-50 dark:bg-gray-700/30 border-b border-gray-100 dark:border-gray-700 flex justify-between items-start gap-3">
                            <div className="flex items-center gap-3 flex-1">
                                {selectedComplaint.student?.photo && selectedComplaint.student.photo !== "wery" ? (
                                    <img src={selectedComplaint.student.photo} className="w-12 h-12 rounded-full object-cover" alt="" />
                                ) : (
                                    <div className="w-12 h-12 rounded-full bg-[#E9F3ED] dark:bg-green-900/30 flex items-center justify-center text-[#5D8E74] dark:text-green-400 text-lg font-bold">
                                        {(selectedComplaint.student?.user?.Full_name || "#").charAt(0)}
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{selectedComplaint.student?.user?.Full_name || t('students.unspecified')}</h3>
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">{selectedComplaint.student?.studentNumber || `#${selectedComplaint.student?.user_id || selectedComplaint.student_id}`}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedComplaint(null)}
                                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-5 overflow-y-auto space-y-4 flex-1">
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1">{t('complaints.title')}</p>
                                <p className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{selectedComplaint.title}</p>
                            </div>

                            <div>
                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1">{t('complaints.description')}</p>
                                <p className="text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/30 rounded-lg p-3 border border-gray-100 dark:border-gray-700 leading-relaxed">
                                    {selectedComplaint.description}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-3 border border-gray-100 dark:border-gray-700">
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1">
                                        <Hash size={10} />
                                        {t('complaints.complaint_id')}
                                    </div>
                                    <p className="text-xs font-mono text-[#3D4B63] dark:text-gray-100">#{selectedComplaint.id}</p>
                                </div>
                            </div>

                            <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-3 border border-gray-100 dark:border-gray-700">
                                <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-2">
                                    <User size={10} />
                                    {t('complaints.student')}
                                </div>
                                <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                                    <p className="flex justify-between">
                                        <span className="text-gray-400 dark:text-gray-500">{t('complaints.student_number')}</span>
                                        <span className="font-mono">{selectedComplaint.student?.studentNumber || t('students.unspecified')}</span>
                                    </p>
                                    <p className="flex justify-between">
                                        <span className="text-gray-400 dark:text-gray-500">{t('complaints.user_id')}</span>
                                        <span className="font-mono">#{selectedComplaint.student?.user_id || t('students.unspecified')}</span>
                                    </p>
                                    <p className="flex justify-between">
                                        <span className="text-gray-400 dark:text-gray-500">{t('complaints.study_start')}</span>
                                        <span className="font-mono">{selectedComplaint.student?.startStudyDate || t('students.unspecified')}</span>
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-3 border border-gray-100 dark:border-gray-700">
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1">
                                        <CalendarDays size={10} />
                                        {t('complaints.created_at')}
                                    </div>
                                    <p className="text-[10px] text-gray-600 dark:text-gray-300 font-mono">{formatDateTime(selectedComplaint.created_at)}</p>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-3 border border-gray-100 dark:border-gray-700">
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1">
                                        <CalendarDays size={10} />
                                        {t('complaints.updated_at')}
                                    </div>
                                    <p className="text-[10px] text-gray-600 dark:text-gray-300 font-mono">{formatDateTime(selectedComplaint.updated_at)}</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-gray-50 dark:bg-gray-700/30 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                            <button
                                onClick={() => setSelectedComplaint(null)}
                                className="border border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 px-4 py-1.5 rounded-md text-[10px] font-bold hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                            >
                                {t('surveys.close_modal')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ComplaintsTable;
