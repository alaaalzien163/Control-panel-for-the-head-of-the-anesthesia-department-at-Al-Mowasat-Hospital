import React, { useState, useEffect, useCallback } from 'react';
import api from '../../../services/api';
import { useTranslation } from 'react-i18next';
import { Loader2, UserCheck, User } from 'lucide-react';
import BackButton from '../../../components/ui/BackButton';
import Table from '../../../components/ui/Table';
import { useToast } from '../../../hooks/useToast';

const StudentManagementTable = () => {
    const { t, i18n } = useTranslation();
    const { showToast } = useToast();
    const [pendingRequests, setPendingRequests] = useState([]);

    const [loadingId, setLoadingId] = useState(null);
    const [isPendingLoading, setIsPendingLoading] = useState(true);

    const getStoredAccepted = () => {
        return JSON.parse(localStorage.getItem('accepted_student_ids') || '[]');
    };

    const fetchPendingStudents = useCallback(async () => {
        try {
            const response = await api.get('/students/pending');

            // دعم أشكال استجابة متعددة (data.data / data / مصفوفة مباشرة)
            const pendingData = response.data?.data?.data || response.data?.data || response.data;
            const list = Array.isArray(pendingData) ? pendingData : [];

            setPendingRequests(list.map(item => {
                const user = item.user || item.student?.user || {};
                return {
                    id: item.id,
                    user_id: item.user_id ?? item.student?.user_id ?? user.id ?? item.id,
                    photo: item.photo || item.student?.photo || user.photo || null,
                    startStudyDate: item.startStudyDate || item.start_study_date || item.student?.startStudyDate || null,
                    Full_name: item.Full_name || item.full_name || user.Full_name || user.full_name || item.name || ''
                };
            }));
        } catch (error) {
            console.error("خطأ في جلب الطلاب المعلقين:", error);
            setPendingRequests([]);
        } finally {
            setIsPendingLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPendingStudents();
    }, [fetchPendingStudents]);

    const handleUpdateStatus = async (studentId, studentUserId, statusValue) => {
        setLoadingId(studentUserId);
        try {
            const response = await api.put(
                `/update/account/student/${studentUserId}/status`,
                { status: statusValue === 1 ? "Active" : String(statusValue) },
                {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.status === "success" || response.data.Status === "Successful" || response.data.data === true || response.data.Data === true || response.data.success === true) {
                const storedAccepted = getStoredAccepted();
                if (!storedAccepted.includes(String(studentUserId))) {
                    storedAccepted.push(String(studentUserId));
                }
                localStorage.setItem('accepted_student_ids', JSON.stringify(storedAccepted));

                setPendingRequests(prev => prev.filter(student => student.user_id !== studentUserId));

                fetchPendingStudents();
            }
        } catch (error) {
            console.error("خطأ في تحديث حساب الطالب:", error);
            showToast(t('students.update_fail'), 'error');
        } finally {
            setLoadingId(null);
        }
    };

    const columns = [
        { header: t('students.student') },
        { header: t('students.year_stage'), align: 'center' },
        { header: t('students.start_date'), align: 'center' },
        { header: t('students.actions'), align: 'center' },
    ];

    return (
        <>
            <BackButton to="/students/overview" className="mb-3" />
            <div className="space-y-8" dir={i18n.dir()}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
                    <UserCheck size={18} className="text-[#3A7057] dark:text-green-400" />
                    <h2 className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{t('students.manage_title')}</h2>
                </div>

                <Table
                    columns={columns}
                    rows={pendingRequests}
                    rowKey={(req) => req.id}
                    loading={isPendingLoading}
                    loadingMessage={t('students.loading_requests')}
                    emptyMessage={t('students.no_pending')}
                    headerTint="light"
                    stickyHeader={false}
                    renderCells={(req) => (
                        <>
                            <td className="p-3">
                                <div className="flex items-center gap-2">
                                    {req.photo ? (
                                        <img src={req.photo} className="w-8 h-8 rounded-full object-cover" alt="" />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-[#E9F3ED] dark:bg-green-900/30 flex items-center justify-center">
                                            <User size={14} className="text-[#5D8E74] dark:text-green-400" />
                                        </div>
                                    )}
                                    <div className="flex flex-col">
                                        <span className="text-[#3D4B63] dark:text-gray-100 font-bold text-xs">
                                            {req.Full_name || t('students.student_number', { id: req.user_id })}
                                        </span>
                                        {req.Full_name && (
                                            <span className="text-gray-400 dark:text-gray-500 text-[10px] font-mono">
                                                {t('students.student_number', { id: req.user_id })}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </td>
                            <td className="p-3 text-center">
                                <span className="bg-[#E9F3ED] dark:bg-green-900/30 text-[#5D8E74] dark:text-green-400 px-3 py-1 rounded-md text-[10px] font-bold">{t('students.status_continuing')}</span>
                            </td>
                            <td className="p-3 text-center text-gray-400 dark:text-gray-500 text-[10px] font-mono">{req.startStudyDate}</td>
                            <td className="p-3">
                                <div className="flex justify-center gap-2">
                                    {loadingId === req.user_id ? (
                                        <Loader2 className="animate-spin text-emerald-600 dark:text-green-400" size={16} />
                                    ) : (
                                        <button
                                            onClick={() => handleUpdateStatus(req.id, req.user_id, 1)}
                                            className="bg-[#3A7057] dark:bg-green-600 text-white px-3 py-1 rounded-md text-[10px] font-bold hover:opacity-90 transition-opacity"
                                        >
                                            {t('students.accept')}
                                        </button>
                                    )}
                                </div>
                            </td>
                        </>
                    )}
                />
            </div>
        </div>
        </>
    );
};

export default StudentManagementTable;