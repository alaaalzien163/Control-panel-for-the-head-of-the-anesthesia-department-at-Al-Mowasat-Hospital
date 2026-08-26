import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Users, UserCheck, GraduationCap, Loader2 } from 'lucide-react';
import BackButton from '../../../components/ui/BackButton';

const StudentsOverview = () => {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();

    const [totalStudents, setTotalStudents] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
            try {
                const response = await axios.get('https://anesthesia-gate.com/api/show/student/in/the/dashboard', {
                    headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
                });
                if (response.data.status === "success") {
                    setTotalStudents(response.data.data ? response.data.data.length : 0);
                }
            } catch (error) {
                console.error("Error fetching student stats:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="space-y-6" dir={i18n.dir()}>
            <BackButton to="/dashboard" className="mb-2" />

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="bg-[#E9F3ED] dark:bg-green-900/30 p-2.5 rounded-xl text-[#3A7057] dark:text-green-400">
                        <Users size={24} />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-[#3D4B63] dark:text-gray-100">{t('dashboard.registered_students')}</h2>
                    </div>
                </div>
                {isLoading ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={24} />
                    </div>
                ) : (
                    <div className="flex items-end gap-2">
                        <span className="text-4xl font-bold text-[#3D4B63] dark:text-gray-100">{totalStudents}</span>
                        <span className="text-sm text-gray-400 dark:text-gray-500 mb-1">{t('dashboard.total_accounts')}</span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                    onClick={() => navigate('/students/all')}
                    className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all text-right group"
                >
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <GraduationCap size={20} className="text-blue-500 dark:text-blue-400" />
                    </div>
                    <h3 className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{t('dashboard.view_students')}</h3>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">{t('students.all_students_title')}</p>
                </button>
                <button
                    onClick={() => navigate('/students/manage')}
                    className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all text-right group"
                >
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-green-900/30 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <UserCheck size={20} className="text-[#5D8E74] dark:text-green-400" />
                    </div>
                    <h3 className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{t('dashboard.manage_students')}</h3>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">{t('students.manage_title')}</p>
                </button>
            </div>
        </div>
    );
};

export default StudentsOverview;