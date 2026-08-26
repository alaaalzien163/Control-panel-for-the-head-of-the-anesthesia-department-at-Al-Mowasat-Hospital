import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { UserPlus, Search, MoreHorizontal, Users, Loader2 } from 'lucide-react';
import BackButton from '../components/ui/BackButton';
import AddSupervisorModal from '../features/supervisors/components/AddSupervisorModal';

const BASE_URL = 'https://anesthesia-gate.com';

const SupervisorsPage = () => {
    const { t, i18n } = useTranslation();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [supervisors, setSupervisors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    const fetchSupervisors = useCallback(async () => {
        const token = localStorage.getItem('adminToken');
        setLoading(true);
        try {
            const response = await axios.get(`${BASE_URL}/api/show/supervisore/account`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // الوصول إلى المصفوفة بناءً على هيكلة الـ API الخاصة بك
            if (response.data && response.data.data && response.data.data.SuperVisoreAccount) {
                setSupervisors(response.data.data.SuperVisoreAccount);
            }
        } catch (err) {
            console.error("Error fetching supervisors:", err);
            setError(t('supervisors.error_fetching'));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => {
        fetchSupervisors();
    }, [fetchSupervisors]);

    // تصفية المشرفين بناءً على البحث
    const filteredSupervisors = supervisors.filter(s =>
        (s.Full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <BackButton to="/dashboard" className="mb-2" />
            {/* القسم العلوي: الهيدر والإحصائيات */}
            <div className="flex justify-between items-start">
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-[#3D4B63] dark:text-gray-100">{t('supervisors.title')}</h2>
                    <p className="text-gray-400 dark:text-gray-500 text-sm">{t('supervisors.subtitle')}</p>
                </div>

                <div className="flex items-center gap-6">
                    <div className="bg-white dark:bg-gray-800 px-8 py-4 rounded-3xl shadow-sm border border-gray-50 dark:border-gray-700 flex items-center gap-6">
                        <div className="text-right">
                            <p className="text-gray-400 dark:text-gray-500 text-[10px]">{t('supervisors.total')}</p>
                            <h4 className="text-2xl font-bold text-[#3D4B63] dark:text-gray-100">{supervisors.length}</h4>
                        </div>
                        <div className="w-12 h-12 bg-[#E9F3ED] dark:bg-green-900/30 rounded-2xl flex items-center justify-center text-[#5D8E74] dark:text-green-400">
                            <Users size={24} />
                        </div>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-[#3A7057] dark:bg-green-600 text-white px-6 py-4 rounded-2xl font-bold hover:bg-[#2d5744] dark:hover:bg-green-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-100 dark:shadow-green-900/30"
                    >
                        <UserPlus size={20} />
                        {t('supervisors.add_supervisor')}
                    </button>
                </div>
            </div>

            {/* جدول المشرفين */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-50 dark:border-gray-700 space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="text-[#3D4B63] dark:text-gray-100 font-bold">{t('supervisors.active_supervisors')}</h3>
                        <p className="text-gray-400 dark:text-gray-500 text-[10px]">{t('supervisors.active_supervisors_desc')}</p>
                    </div>
                    <div className="relative w-72">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-500" size={18} />
                        <input
                            type="text"
                            placeholder={t('supervisors.search_placeholder')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pr-10 pl-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600 rounded-xl text-xs outline-none focus:ring-1 focus:ring-emerald-200 dark:focus:ring-green-600 dark:text-gray-100"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={40} />
                        <p className="text-gray-400 dark:text-gray-500 text-sm">{t('supervisors.loading')}</p>
                    </div>
                ) : error ? (
                    <div className="text-center py-10 text-red-500 dark:text-red-400 text-sm">{error}</div>
                ) : (
                    <table className="w-full text-right border-collapse">
                        <thead>
                            <tr className="text-gray-400 dark:text-gray-500 text-xs border-b border-gray-50 dark:border-gray-700">
                                <th className="pb-4 font-medium">{t('supervisors.table.supervisor')}</th>
                                <th className="pb-4 font-medium">{t('supervisors.table.email')}</th>
                                {/* <th className="pb-4 font-medium text-center">{t('supervisors.table.status')}</th> */}
                                <th className="pb-4 font-medium text-center">{t('supervisors.table.created_at')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                            {filteredSupervisors.length > 0 ? (
                                filteredSupervisors.map((s) => (
                                    <tr key={s.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="py-4 flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-green-900/30 flex items-center justify-center text-[#3A7057] dark:text-green-400 font-bold text-xs">
                                                {(s.Full_name || '#').charAt(0)}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{s.Full_name}</span>
                                                <span className="text-[10px] text-gray-400 dark:text-gray-500">{s.role}</span>
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <span className="text-xs text-gray-500 dark:text-gray-400">{s.email}</span>
                                        </td>
                                        {/* <td className="py-4 text-center">
                                            <span className={`px-3 py-1 rounded-md text-[10px] font-medium ${s.status === 'Active' ? 'bg-emerald-50 dark:bg-green-900/30 text-[#5D8E74] dark:text-green-400' : 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400'
                                                }`}>
                                                {s.status === 'Active' ? t('supervisors.table.active') : s.status}
                                            </span>
                                        </td> */}
                                        <td className="py-4 text-center text-gray-400 dark:text-gray-500 text-xs">
                                            {new Date(s.created_at).toLocaleDateString(i18n.language === 'ar' ? 'ar-SA' : 'en-US')}
                                        </td>
                                        {/* <td className="py-4">
                                                <button className="text-gray-300 hover:text-gray-600 transition-colors">
                                                    <MoreHorizontal size={20} />
                                                </button>
                                            </td> */}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-10 text-center text-gray-400 dark:text-gray-500 text-sm">{t('supervisors.table.no_results')}</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            <AddSupervisorModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchSupervisors} // تحديث القائمة بعد الإضافة بنجاح
            />
        </div>
    );
};

export default SupervisorsPage;
