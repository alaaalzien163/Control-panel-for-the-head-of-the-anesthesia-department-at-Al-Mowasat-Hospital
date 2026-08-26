import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Loader2, MessageSquareText, BarChart3 } from 'lucide-react';
import BackButton from '../components/ui/BackButton';

const SurveyAnswersDetailPage = () => {
    const { t, i18n } = useTranslation();
    const { id } = useParams();
    const [survey, setSurvey] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSurvey = async () => {
            setIsLoading(true);
            const token = localStorage.getItem('adminToken');
            try {
                const response = await axios.get(`https://anesthesia-gate.com/api/admin/survey/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });
                setSurvey(response.data?.data || null);
            } catch (error) {
                console.error("Error fetching survey:", error);
                setSurvey(null);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSurvey();
    }, [id]);

    if (isLoading) {
        return (
            <div className="max-w-4xl mx-auto flex justify-center items-center py-20">
                <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={24} />
            </div>
        );
    }

    if (!survey) {
        return (
            <div className="max-w-4xl mx-auto">
                <BackButton to="/survey-answers" className="mb-3" />
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center">
                    <p className="text-gray-400 dark:text-gray-500 text-sm">{t('surveys.survey_not_found')}</p>
                </div>
            </div>
        );
    }

    const questions = survey.question || [];

    return (
        <div className="max-w-4xl mx-auto" dir={i18n.dir()}>
            <BackButton to="/survey-answers" className="mb-3" />

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6">
                <h2 className="text-xl font-bold text-[#3D4B63] dark:text-gray-100 mb-2">{survey.title}</h2>
                {survey.description && (
                    <p className="text-sm text-gray-400 dark:text-gray-500 mb-3">{survey.description}</p>
                )}
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-400 rounded-md text-xs">
                    {survey.type === 'medical_state' ? t('surveys.student_audience') : t('surveys.supervisor_audience')}
                </span>
            </div>

            {questions.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center">
                    <MessageSquareText size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                    <p className="text-gray-400 dark:text-gray-500 text-sm font-medium">{t('surveys.no_questions')}</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {questions.map((question) => {
                        const choices = question.question_choices || [];
                        return (
                            <div key={question.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
                                <div className="flex items-start gap-3 mb-4">
                                    <span className="bg-[#E9F3ED] dark:bg-green-900/30 text-[#3A7057] dark:text-green-400 font-mono text-xs px-2 py-1 rounded-md font-bold mt-0.5">
                                        {question.id}
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{question.text}</p>
                                        <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                            {question.question_type === 'multiple_choice' ? t('surveys.multiple_choice') : t('surveys.text_type')}
                                        </span>
                                    </div>
                                </div>

                                {question.question_type === 'multiple_choice' && choices.length > 0 ? (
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
                                        {t('surveys.text_info')}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SurveyAnswersDetailPage;
