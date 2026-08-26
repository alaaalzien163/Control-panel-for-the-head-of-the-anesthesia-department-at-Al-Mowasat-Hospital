import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Loader2, User, GraduationCap, ClipboardList, Stethoscope, CheckCircle2, XCircle, AlertCircle, Download } from 'lucide-react';
import BackButton from '../components/ui/BackButton';
import { downloadElementAsPdf } from '../utils/exportPdf';

const StudentProgressPage = () => {
    const { t, i18n } = useTranslation();
    const { id } = useParams();
    const [progress, setProgress] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);
    const reportRef = useRef(null);

    const handleDownloadPdf = async () => {
        if (!reportRef.current || isExporting) return;
        setIsExporting(true);
        try {
            const fileName = progress?.student_name
                ? `تقرير-تقدم-${progress.student_name.replace(/[\\/:*?"<>|]/g, '')}.pdf`
                : `progress-${id}.pdf`;
            await downloadElementAsPdf(reportRef.current, fileName);
        } catch (error) {
            console.error('Error exporting progress to PDF:', error);
        } finally {
            setIsExporting(false);
        }
    };

    useEffect(() => {
        const fetchProgress = async () => {
            const token = localStorage.getItem('adminToken');
            try {
                const response = await axios.get(`https://anesthesia-gate.com/api/student/${id}/progress`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });
                if (response.data.status === "success") {
                    setProgress(response.data);
                }
            } catch (error) {
                console.error("Error fetching student progress:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProgress();
    }, [id]);

    const getEvaluationIcon = (evaluation) => {
        const val = String(evaluation || '').toLowerCase();
        if (val === 'good' || val === 'excellent') {
            return <CheckCircle2 size={14} className="text-green-500 dark:text-green-400" />;
        }
        if (val === 'bad' || val === 'poor') {
            return <XCircle size={14} className="text-red-500 dark:text-red-400" />;
        }
        return <AlertCircle size={14} className="text-gray-400 dark:text-gray-500" />;
    };

    const getEvaluationColor = (evaluation) => {
        const val = String(evaluation || '').toLowerCase();
        if (val === 'good' || val === 'excellent') return 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 border-green-100 dark:border-green-700';
        if (val === 'bad' || val === 'poor') return 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 border-red-100 dark:border-red-800';
        return 'bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 border-gray-100 dark:border-gray-600';
    };

    return (
        <div className="max-w-5xl mx-auto" dir={i18n.dir()}>
            <div className="flex items-center justify-between mb-3">
                <BackButton to="/students/all" />
                {!isLoading && progress && (
                    <button
                        onClick={handleDownloadPdf}
                        disabled={isExporting}
                        className="inline-flex items-center gap-1.5 text-[#3A7057] dark:text-green-400 bg-[#E9F3ED] dark:bg-green-900/30 hover:bg-[#dcebe1] dark:hover:bg-green-900/50 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Download size={15} />
                        {isExporting ? t('students.downloading') : t('students.download_pdf')}
                    </button>
                )}
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center gap-2 py-20 text-gray-400 dark:text-gray-500 text-xs">
                    <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={20} />
                    {t('students.loading_progress')}
                </div>
            ) : !progress ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center">
                    <p className="text-gray-400 dark:text-gray-500 text-sm font-medium">{t('students.no_progress')}</p>
                </div>
            ) : (
                <div ref={reportRef}>
                    {/* بطاقة معلومات الطالب */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-[#E9F3ED] dark:bg-green-900/30 flex items-center justify-center text-[#5D8E74] dark:text-green-400">
                                <User size={24} />
                            </div>
                            <div className="flex-1">
                                <h2 className="text-lg font-bold text-[#3D4B63] dark:text-gray-100 mb-1">{progress.student_name}</h2>
                                <div className="flex items-center gap-3 flex-wrap text-[10px] text-gray-400 dark:text-gray-500 font-medium">
                                    <span className="inline-flex items-center gap-1">
                                        <GraduationCap size={12} />
                                        {t('students.stage_id', { id: progress.stage_id })}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <User size={12} />
                                        {t('students.student_id')}: #{progress.student_id}
                                    </span>
                                </div>
                            </div>
                            <div className="bg-[#E9F3ED] dark:bg-green-900/30 text-[#3A7057] dark:text-green-400 px-4 py-2 rounded-xl text-sm font-bold">
                                {progress.data?.length || 0} {t('students.categories_count')}
                            </div>
                        </div>
                    </div>

                    {/* فئات الحالات الطبية */}
                    <div className="space-y-6">
                        {progress.data?.map((category) => (
                            <div key={category.category_id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                                <div className="p-4 bg-gray-50 dark:bg-gray-700/30 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
                                    <ClipboardList size={16} className="text-[#3A7057] dark:text-green-400" />
                                    <h3 className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{category.category_name}</h3>
                                </div>

                                <div className="p-4 space-y-4">
                                    {category.medical_states?.length === 0 ? (
                                        <p className="text-center text-gray-400 dark:text-gray-500 text-xs py-4">{t('students.no_states')}</p>
                                    ) : (
                                        category.medical_states?.map((state) => (
                                            <div key={state.medical_state_id} className="border border-gray-100 dark:border-gray-700 rounded-lg overflow-hidden">
                                                <div className="p-3 bg-[#E9F3ED] dark:bg-green-900/20 flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <Stethoscope size={14} className="text-[#5D8E74] dark:text-green-400" />
                                                        <span className="text-xs font-bold text-[#3D4B63] dark:text-gray-100">{state.medical_state_name}</span>
                                                    </div>
                                                    <span className="px-2 py-0.5 bg-white dark:bg-gray-800 text-[#5D8E74] dark:text-green-400 rounded-md text-[10px] font-bold">
                                                        {state.achieved_count} {t('students.achieved_count')}
                                                    </span>
                                                </div>

                                                <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                                    {state.procedures?.length === 0 ? (
                                                        <p className="p-3 text-center text-gray-400 dark:text-gray-500 text-[10px]">{t('students.no_procedures')}</p>
                                                    ) : (
                                                        state.procedures?.map((procedure) => (
                                                            <div key={procedure.pivot_id} className="p-3 flex items-start justify-between gap-3">
                                                                <div className="flex items-start gap-2 flex-1">
                                                                    {getEvaluationIcon(procedure.evaluation)}
                                                                    <div>
                                                                        <p className="text-xs font-bold text-[#3D4B63] dark:text-gray-100">{procedure.procedure_name}</p>
                                                                        {procedure.note && (
                                                                            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 bg-gray-50 dark:bg-gray-700/30 rounded p-1.5 border border-dashed border-gray-100 dark:border-gray-600">
                                                                                {t('students.note')}: {procedure.note}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <span className={`flex-shrink-0 px-2.5 py-1 rounded-md text-[10px] font-bold border ${getEvaluationColor(procedure.evaluation)}`}>
                                                                    {procedure.evaluation || t('students.unspecified')}
                                                                </span>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentProgressPage;