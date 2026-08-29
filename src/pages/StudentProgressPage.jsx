import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { Loader2, Download } from 'lucide-react';
import BackButton from '../components/ui/BackButton';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import { downloadElementAsPdf } from '../utils/exportPdf';
import { buildReportGroups } from '../utils/progressReport';
import ProgressStageSections from '../features/students/components/ProgressStageSections';

const StudentProgressPage = () => {
    const { t, i18n } = useTranslation();
    const { id } = useParams();
    const [progress, setProgress] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isExporting, setIsExporting] = useState(false);
    const reportRef = useRef(null);

    const fetchProgress = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.get(`/student/${id}/progress`);
            if (response.data?.status === 'success') {
                setProgress(response.data);
            } else {
                setProgress(null);
                setError(response.data?.message || t('dashboard.server_error'));
            }
        } catch (err) {
            console.error('Error fetching student progress:', err);
            setProgress(null);
            setError(err.response?.data?.message || t('dashboard.server_error'));
        } finally {
            setIsLoading(false);
        }
    }, [id, t]);

    useEffect(() => {
        fetchProgress();
    }, [fetchProgress]);

    const handleDownloadPdf = async () => {
        if (!reportRef.current || isExporting) return;
        setIsExporting(true);
        try {
            const fileName = progress?.student_name
                ? `تقرير-تقدم-${progress.student_name.replace(/[\\/:*?"<>|]/g, '')}.pdf`
                : `progress-${id}.pdf`;
            await downloadElementAsPdf(reportRef.current, fileName);
        } catch (err) {
            console.error('Error exporting progress to PDF:', err);
        } finally {
            setIsExporting(false);
        }
    };

    // الاستجابة تعيد stages، وكل ستاج يحتوي فئاته وحالاته الطبية
    const groups = progress ? buildReportGroups(progress.stages) : [];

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
            ) : error ? (
                <Card variant="surface">
                    <EmptyState
                        message={error}
                        size="lg"
                        action={
                            <button
                                type="button"
                                onClick={fetchProgress}
                                className="text-[#3A7057] dark:text-green-400 text-xs font-bold hover:underline"
                            >
                                {t('common.retry')}
                            </button>
                        }
                    />
                </Card>
            ) : !progress ? (
                <Card variant="surface">
                    <EmptyState message={t('students.no_progress')} size="lg" />
                </Card>
            ) : (
                <div ref={reportRef} dir={i18n.dir()}>
                    <Card variant="surface" padding="lg">
                        {/* ترويسة التقرير */}
                        <div className="mb-6">
                            <h1 className="text-lg font-bold text-[#3D4B63] dark:text-gray-100">
                                {t('students.progress_report_title')}
                            </h1>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                {t('students.student_name')}:{' '}
                                <span className="font-bold text-[#3D4B63] dark:text-gray-100">
                                    {progress.student_name || t('students.unspecified')}
                                </span>
                            </p>
                        </div>

                        {/* أقسام الستاجات */}
                        {groups.length === 0 ? (
                            <EmptyState message={t('students.no_progress')} size="md" />
                        ) : (
                            <ProgressStageSections groups={groups} />
                        )}

                        {/* خانات التوقيع - نص فقط حتى تبقى ظاهرة في ملف PDF */}
                        <div className="mt-10 pt-6 border-t border-gray-200 dark:border-gray-700 flex flex-wrap items-end justify-between gap-8">
                            <div className="flex items-end gap-2 text-xs font-bold text-[#3D4B63] dark:text-gray-100">
                                <span>{t('profile.role')}:</span>
                                <span className="inline-block w-40 border-b border-dotted border-gray-400 dark:border-gray-500" />
                            </div>
                            <div className="flex items-end gap-2 text-xs font-bold text-[#3D4B63] dark:text-gray-100">
                                <span>{t('students.signature')}:</span>
                                <span className="inline-block w-40 border-b border-dotted border-gray-400 dark:border-gray-500" />
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default StudentProgressPage;
