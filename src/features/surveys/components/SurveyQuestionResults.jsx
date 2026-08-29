import React from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3, CalendarDays } from 'lucide-react';
import { formatDateTime } from '../../../utils/date';

/**
 * نتائج أسئلة الاستبيان.
 * - سؤال اختيار من متعدد: النسب تأتي من question_choices[].percentage (وتكون answers فارغة).
 * - سؤال نصي: الإجابات تأتي من answers[].text_answer.
 * مكوّن عرض فقط (بدون جلب بيانات) حتى يكون قابلاً للاختبار.
 */
const SurveyQuestionResults = ({ questions = [] }) => {
    const { t, i18n } = useTranslation();

    return (
        <div className="space-y-6">
            {questions.map((question) => {
                const choices = question.question_choices || [];
                const isMultipleChoice = question.question_type === 'multiple_choice';
                // تجاهل الإجابات الفارغة حتى لا تظهر بطاقة بدون نص
                const textAnswers = (question.answers || []).filter(
                    (answer) => typeof answer.text_answer === 'string' && answer.text_answer.trim() !== ''
                );

                return (
                    <div key={question.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
                        <div className="flex items-start gap-3 mb-4">
                            <span className="bg-[#E9F3ED] dark:bg-green-900/30 text-[#3A7057] dark:text-green-400 font-mono text-xs px-2 py-1 rounded-md font-bold mt-0.5">
                                {question.id}
                            </span>
                            <div>
                                <p className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{question.text}</p>
                                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                    {isMultipleChoice ? t('surveys.multiple_choice') : t('surveys.text_type')}
                                </span>
                            </div>
                        </div>

                        {isMultipleChoice ? (
                            choices.length > 0 ? (
                                <div className="space-y-3 pr-1">
                                    {choices.map((choice) => {
                                        const percentage = Number(choice.percentage ?? 0);
                                        return (
                                            <div key={choice.id}>
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <span className="text-xs font-bold text-[#3D4B63] dark:text-gray-100">{choice.choise_title}</span>
                                                    <span className="flex items-center gap-1 text-[11px] font-bold text-[#3A7057] dark:text-green-400">
                                                        <BarChart3 size={12} />
                                                        {percentage.toFixed(2)}%
                                                    </span>
                                                </div>
                                                <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-[#5D8E74] dark:bg-green-500 rounded-full transition-all"
                                                        style={{ width: `${Math.min(percentage, 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-center text-gray-400 dark:text-gray-500 text-xs py-4">
                                    {t('surveys.no_choices')}
                                </p>
                            )
                        ) : textAnswers.length > 0 ? (
                            <div className="space-y-2">
                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500">
                                    {textAnswers.length} {t('surveys.answers_count')}
                                </p>
                                {textAnswers.map((answer) => (
                                    <div
                                        key={answer.id}
                                        className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-3 border border-gray-100 dark:border-gray-700"
                                    >
                                        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap break-words">
                                            {answer.text_answer}
                                        </p>
                                        <div className="flex items-center gap-1 mt-2 text-[10px] text-gray-400 dark:text-gray-500">
                                            <CalendarDays size={10} />
                                            {formatDateTime(answer.created_at, i18n.language, { fallback: t('students.unspecified') })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-gray-400 dark:text-gray-500 text-xs py-4">
                                {t('surveys.no_answers_question')}
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default SurveyQuestionResults;
