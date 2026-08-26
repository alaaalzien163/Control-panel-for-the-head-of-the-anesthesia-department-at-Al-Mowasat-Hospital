import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Loader2, Eye, MessageSquareText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../components/ui/BackButton';

const SurveyAnswersPage = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [surveys, setSurveys] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchAnswers = async () => {
            const token = localStorage.getItem('adminToken');
            try {
                const response = await axios.get('https://anesthesia-gate.com/api/show/sruvy/answers', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });

                const data = response.data?.data?.data || [];
                if (Array.isArray(data)) {
                    setSurveys(data);
                }
            } catch (error) {
                console.error("Error fetching survey answers:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAnswers();
    }, []);

    const hasAnswers = (survey) => {
        return survey.questions?.some(q =>
            (q.all_answers?.length > 0) ||
            (q.answers?.length > 0) ||
            (q.answer_data?.length > 0) ||
            (q.user_answers?.length > 0)
        );
    };

    return (
        <div className="max-w-6xl mx-auto" dir={i18n.dir()}>
            <BackButton to="/survey" className="mb-3" />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-[#3D4B63] dark:text-gray-100 mb-2">{t('surveys.answers_title')}</h2>
                    <p className="text-gray-400 dark:text-gray-500 text-sm">{t('surveys.answers_subtitle')}</p>
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center gap-2 py-12 text-gray-400 dark:text-gray-500 text-xs">
                    <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={20} />
                    {t('surveys.loading')}
                </div>
            ) : surveys.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center">
                    <MessageSquareText size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                    <p className="text-gray-400 dark:text-gray-500 text-sm font-medium">{t('surveys.no_answers')}</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {surveys.map((survey) => (
                        <div
                            key={survey.survey_id}
                            onClick={() => navigate(`/survey-answers/${survey.survey_id}`, { state: { survey } })}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 hover:border-emerald-200 dark:hover:border-green-700 transition-all cursor-pointer group"
                        >
                            <div className="flex justify-between items-start gap-3">
                                <div className="flex-1">
                                    <h3 className="text-sm font-bold text-[#3D4B63] dark:text-gray-100 mb-1">
                                        {survey.survey_title}
                                    </h3>
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 line-clamp-2 mb-2">
                                        {survey.survey_description}
                                    </p>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-400 rounded-md text-[9px]">
                                            {survey.survey_type === 'medical_state' ? t('surveys.student_audience') : t('surveys.supervisor_audience')}
                                        </span>
                                        <span className="text-[9px] text-gray-400 dark:text-gray-500">
                                            {survey.questions?.length || 0} {t('surveys.questions_count')}
                                        </span>
                                        {hasAnswers(survey) && (
                                            <span className="px-2 py-0.5 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-md text-[9px] font-bold">
                                                {t('surveys.has_answers')}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-[#E9F3ED] dark:bg-green-900/30 flex items-center justify-center text-[#5D8E74] dark:text-green-400 group-hover:bg-[#5D8E74] dark:group-hover:bg-green-600 group-hover:text-white transition-all">
                                    <Eye size={16} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SurveyAnswersPage;