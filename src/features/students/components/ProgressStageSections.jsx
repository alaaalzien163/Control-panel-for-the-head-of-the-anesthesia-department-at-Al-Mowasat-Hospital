import React from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import EmptyState from '../../../components/ui/EmptyState';

// قيم التقييم التي يعيدها السيرفر بالإنجليزية، ولكل منها مفتاح ترجمة.
const EVALUATION_KEYS = {
    good: 'students.evaluation_good',
    excellent: 'students.evaluation_excellent',
    bad: 'students.evaluation_bad',
    poor: 'students.evaluation_poor',
};

const HEADER_CELL = 'p-3 text-gray-400 dark:text-gray-500 font-medium text-xs';
const GROUP_CELL = 'p-3 align-top text-xs text-[#3D4B63] dark:text-gray-100 border-e border-gray-100 dark:border-gray-700';

const getEvaluationIcon = (evaluation) => {
    const value = String(evaluation || '').toLowerCase();
    if (value === 'good' || value === 'excellent') {
        return <CheckCircle2 size={14} className="text-green-500 dark:text-green-400" />;
    }
    if (value === 'bad' || value === 'poor') {
        return <XCircle size={14} className="text-red-500 dark:text-red-400" />;
    }
    return <AlertCircle size={14} className="text-gray-400 dark:text-gray-500" />;
};

const getEvaluationColor = (evaluation) => {
    const value = String(evaluation || '').toLowerCase();
    if (value === 'good' || value === 'excellent') return 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 border-green-100 dark:border-green-700';
    if (value === 'bad' || value === 'poor') return 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 border-red-100 dark:border-red-800';
    return 'bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 border-gray-100 dark:border-gray-600';
};

/**
 * أقسام تقرير التقدم: قسم لكل ستاج، وداخله جدول بستة أعمدة.
 * مكوّن عرض فقط (بدون جلب بيانات) حتى يكون قابلاً للاختبار.
 */
const ProgressStageSections = ({ groups = [] }) => {
    const { t } = useTranslation();

    const getEvaluationLabel = (evaluation) => {
        const key = EVALUATION_KEYS[String(evaluation || '').toLowerCase()];
        if (key) return t(key);
        return evaluation || t('students.unspecified');
    };

    return (
        <div className="space-y-8">
            {groups.map((group) => (
                <section key={group.key}>
                    {/* ترويسة الستاج */}
                    <div className="flex items-center gap-2 mb-2">
                        <h2 className="text-xs font-bold text-[#3D4B63] dark:text-gray-100">
                            {t('students.stage_number', { number: group.stageId })}
                        </h2>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#E9F3ED] dark:bg-green-900/30 text-[#3A7057] dark:text-green-400 border border-green-100 dark:border-green-700">
                            {group.evaluatedCount} {t('students.evaluated_count_label')}
                        </span>
                    </div>

                    {group.rows.length === 0 ? (
                        <EmptyState message={t('students.no_progress')} size="sm" />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-right border-collapse">
                                <thead>
                                    <tr className="bg-[#F8FAF9] dark:bg-gray-700/30 border-b border-gray-100 dark:border-gray-700">
                                        <th className={HEADER_CELL}>{t('students.category')}</th>
                                        <th className={HEADER_CELL}>{t('students.medical_state')}</th>
                                        <th className={`${HEADER_CELL} text-center`}>{t('students.achieved')}</th>
                                        <th className={HEADER_CELL}>{t('students.procedure')}</th>
                                        <th className={`${HEADER_CELL} text-center`}>{t('students.evaluation')}</th>
                                        <th className={HEADER_CELL}>{t('students.note')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                    {group.rows.map((row) => (
                                        <tr key={row.key}>
                                            {row.showCategory && (
                                                <td rowSpan={row.categorySpan} className={`${GROUP_CELL} font-bold`}>
                                                    {row.category.category_name || t('students.unspecified')}
                                                </td>
                                            )}
                                            {row.showState && (
                                                <td rowSpan={row.stateSpan} className={GROUP_CELL}>
                                                    {row.state?.medical_state_name || '—'}
                                                </td>
                                            )}
                                            {row.showState && (
                                                <td rowSpan={row.stateSpan} className={`${GROUP_CELL} text-center font-bold`}>
                                                    {row.state?.achieved_count ?? '—'}
                                                </td>
                                            )}

                                            {row.procedure ? (
                                                <>
                                                    <td className="p-3 align-top text-xs font-bold text-[#3D4B63] dark:text-gray-100">
                                                        {row.procedure.procedure_name || t('students.unspecified')}
                                                    </td>
                                                    <td className="p-3 align-top text-center">
                                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold border ${getEvaluationColor(row.procedure.evaluation)}`}>
                                                            {getEvaluationIcon(row.procedure.evaluation)}
                                                            {getEvaluationLabel(row.procedure.evaluation)}
                                                        </span>
                                                    </td>
                                                    <td className="p-3 align-top text-[10px] text-gray-500 dark:text-gray-400">
                                                        {row.procedure.note || '—'}
                                                    </td>
                                                </>
                                            ) : (
                                                <td colSpan={3} className="p-3 text-center text-[10px] text-gray-400 dark:text-gray-500">
                                                    {t(row.emptyKey)}
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            ))}
        </div>
    );
};

export default ProgressStageSections;
