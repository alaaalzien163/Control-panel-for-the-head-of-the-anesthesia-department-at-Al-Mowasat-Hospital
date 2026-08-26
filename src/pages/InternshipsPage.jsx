import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Loader2, Search, Stethoscope, Users, UserCheck, ClipboardList, ChevronDown, ChevronUp, Layers, Activity } from 'lucide-react';
import BackButton from '../components/ui/BackButton';

const InternshipsPage = () => {
    const { t, i18n } = useTranslation();

    const [stages, setStages] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedStages, setExpandedStages] = useState({});

    const getToken = () => localStorage.getItem('adminToken') || localStorage.getItem('token');

    const fetchStages = useCallback(async () => {
        const token = getToken();
        setIsLoading(true);
        setError(null);
        try {
            const response = await axios.get('https://anesthesia-gate.com/api/admin/stages/details', {
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
            });
            if (response.data.status === true) {
                setStages(response.data.data);
            } else {
                setError(response.data.message || t('dashboard.fetch_error'));
            }
        } catch (error) {
            console.error("خطأ في جلب تفاصيل فترة التدريب:", error);
            setError(error.response?.data?.message || t('dashboard.server_error'));
        } finally {
            setIsLoading(false);
        }
    }, [t]);

    useEffect(() => {
        fetchStages();
    }, [fetchStages]);

    const toggleExpand = (stageId) => {
        setExpandedStages(prev => ({ ...prev, [stageId]: !prev[stageId] }));
    };

    const filteredStages = stages.filter(stage =>
        (stage.stage_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (stage.medical_state_name || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    // const totalStudents = stages.reduce((sum, s) => sum + (s.students?.length || 0), 0);
    // const totalSupervisors = new Set(stages.flatMap(s => s.supervisors || [])).size;
    // const totalProcedures = new Set(stages.flatMap(s => s.procedures || [])).size;

    return (
        <div className="space-y-6" dir={i18n.dir()}>
            <BackButton to="/dashboard" className="mb-2" />
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="bg-[#E9F3ED] dark:bg-green-900/30 p-2.5 rounded-xl text-[#3A7057] dark:text-green-400">
                    <Stethoscope size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-[#3D4B63] dark:text-gray-100">{t('dashboard.stages_details')}</h2>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{t('dashboard.subtitle')}</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="w-9 h-9 rounded-lg bg-[#E9F3ED] dark:bg-green-900/30 flex items-center justify-center mb-2">
                        <Layers size={18} className="text-[#5D8E74] dark:text-green-400" />
                    </div>
                    <p className="text-2xl font-bold text-[#3D4B63] dark:text-gray-100">{stages.length}</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">{t('dashboard.total_stages')}</p>
                </div>
                {/* <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-2">
                        <Users size={18} className="text-blue-500 dark:text-blue-400" />
                    </div>
                    <p className="text-2xl font-bold text-[#3D4B63] dark:text-gray-100">{totalStudents}</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">{t('dashboard.registered_students')}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center mb-2">
                        <UserCheck size={18} className="text-amber-500 dark:text-amber-400" />
                    </div>
                    <p className="text-2xl font-bold text-[#3D4B63] dark:text-gray-100">{totalSupervisors}</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">{t('dashboard.supervisors')}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="w-9 h-9 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center mb-2">
                        <Activity size={18} className="text-purple-500 dark:text-purple-400" />
                    </div>
                    <p className="text-2xl font-bold text-[#3D4B63] dark:text-gray-100">{totalProcedures}</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">{t('dashboard.procedures')}</p>
                </div> */}
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`${t('common.search')}...`}
                    className="w-full pr-9 pl-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-[#3D4B63] dark:text-gray-100 outline-none focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-600 transition-all"
                />
            </div>

            {/* Stages List */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                {isLoading ? (
                    <div className="p-12 text-center">
                        <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400 mx-auto" size={28} />
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">{t('dashboard.stages_details')}</p>
                    </div>
                ) : error ? (
                    <div className="p-8 text-center">
                        <p className="text-red-500 dark:text-red-400 text-xs font-medium mb-3">{error}</p>
                        <button
                            onClick={fetchStages}
                            className="text-[#3A7057] dark:text-green-400 text-xs font-bold hover:underline"
                        >
                            {t('common.retry')}
                        </button>
                    </div>
                ) : filteredStages.length === 0 ? (
                    <div className="p-8 text-center">
                        <Stethoscope size={40} className="text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-400 dark:text-gray-500 text-xs font-medium">
                            {searchQuery ? t('dashboard.no_stages') : t('dashboard.no_stages')}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
                        {filteredStages.map((stage) => (
                            <div key={stage.stage_id}>
                                <button
                                    onClick={() => toggleExpand(stage.stage_id)}
                                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-right"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-9 h-9 rounded-full bg-[#E9F3ED] dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                                            <Stethoscope size={16} className="text-[#5D8E74] dark:text-green-400" />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-bold text-[#3D4B63] dark:text-gray-100 truncate">{stage.stage_name}</h3>
                                            <p className="text-[10px] text-gray-400 dark:text-gray-500 truncate">{stage.medical_state_name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0 mr-2">
                                        <div className="hidden sm:flex items-center gap-1.5">
                                            <span className="bg-[#f0f7f3] dark:bg-green-900/30 text-[#5D8E74] dark:text-green-400 text-[9px] px-2 py-0.5 rounded-full font-bold">
                                                {stage.students?.length || 0} {t('dashboard.students')}
                                            </span>
                                            <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[9px] px-2 py-0.5 rounded-full font-bold">
                                                {stage.supervisors?.length || 0} {t('dashboard.supervisors')}
                                            </span>
                                        </div>
                                        {expandedStages[stage.stage_id] ? (
                                            <ChevronUp size={16} className="text-gray-400 dark:text-gray-500" />
                                        ) : (
                                            <ChevronDown size={16} className="text-gray-400 dark:text-gray-500" />
                                        )}
                                    </div>
                                </button>

                                {expandedStages[stage.stage_id] && (
                                    <div className="px-4 pb-5 border-t border-gray-50 dark:border-gray-700 pt-4 space-y-5">
                                        {/* Supervisors */}
                                        <div>
                                            <div className="flex items-center gap-1.5 mb-2">
                                                <UserCheck size={14} className="text-[#3A7057] dark:text-green-400" />
                                                <span className="text-[10px] font-bold text-[#3D4B63] dark:text-gray-100">{t('dashboard.supervisors')}</span>
                                                <span className="text-[9px] text-gray-400 dark:text-gray-500">({stage.supervisors?.length || 0})</span>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                {stage.supervisors?.length > 0 ? stage.supervisors.map((sup, idx) => (
                                                    <span key={idx} className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded-md text-[10px] font-bold">
                                                        {sup}
                                                    </span>
                                                )) : (
                                                    <span className="text-[10px] text-gray-400 dark:text-gray-500">{t('dashboard.no_students_stage')}</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Procedures */}
                                        <div>
                                            <div className="flex items-center gap-1.5 mb-2">
                                                <ClipboardList size={14} className="text-[#3A7057] dark:text-green-400" />
                                                <span className="text-[10px] font-bold text-[#3D4B63] dark:text-gray-100">{t('dashboard.procedures')}</span>
                                                <span className="text-[9px] text-gray-400 dark:text-gray-500">({stage.procedures?.length || 0})</span>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                {stage.procedures?.length > 0 ? stage.procedures.map((proc, idx) => (
                                                    <span key={idx} className="bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-md text-[9px] font-medium">
                                                        {proc}
                                                    </span>
                                                )) : (
                                                    <span className="text-[10px] text-gray-400 dark:text-gray-500">{t('dashboard.no_students_stage')}</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Students */}
                                        <div>
                                            <div className="flex items-center gap-1.5 mb-2">
                                                <Users size={14} className="text-[#3A7057] dark:text-green-400" />
                                                <span className="text-[10px] font-bold text-[#3D4B63] dark:text-gray-100">{t('dashboard.students')}</span>
                                                <span className="text-[9px] text-gray-400 dark:text-gray-500">({stage.students?.length || 0})</span>
                                            </div>
                                            {stage.students?.length > 0 ? (
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-right">
                                                        <thead>
                                                            <tr className="border-b border-gray-100 dark:border-gray-700">
                                                                <th className="py-1.5 px-2 text-[10px] font-bold text-gray-400 dark:text-gray-500">{t('students.student_name')}</th>
                                                                <th className="py-1.5 px-2 text-[10px] font-bold text-gray-400 dark:text-gray-500 text-center">{t('dashboard.complete')}</th>
                                                                <th className="py-1.5 px-2 text-[10px] font-bold text-gray-400 dark:text-gray-500">{t('students.student_id')}</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                                            {stage.students.map((student) => (
                                                                <tr key={student.stage_student_id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                                                    <td className="py-2 px-2 text-xs font-bold text-[#3D4B63] dark:text-gray-100">{student.student_name}</td>
                                                                    <td className="py-2 px-2 text-center">
                                                                        {student.is_complete ? (
                                                                            <span className="text-[10px] bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                                                                                {t('dashboard.complete')}
                                                                            </span>
                                                                        ) : (
                                                                            <span className="text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 px-2 py-0.5 rounded-full font-bold">
                                                                                {t('dashboard.incomplete')}
                                                                            </span>
                                                                        )}
                                                                    </td>
                                                                    <td className="py-2 px-2 text-[10px] text-gray-400 dark:text-gray-500">{student.note || '—'}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            ) : (
                                                <p className="text-[10px] text-gray-400 dark:text-gray-500">{t('dashboard.no_students_stage')}</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default InternshipsPage;