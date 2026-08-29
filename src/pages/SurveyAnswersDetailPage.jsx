import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { Loader2, MessageSquareText } from 'lucide-react';
import BackButton from '../components/ui/BackButton';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import SurveyQuestionResults from '../features/surveys/components/SurveyQuestionResults';

const SurveyAnswersDetailPage = () => {
    const { t, i18n } = useTranslation();
    const { id } = useParams();
    const [survey, setSurvey] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSurvey = async () => {
            setIsLoading(true);
            try {
                const response = await api.get(`/admin/survey/${id}`);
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
                <Card variant="surface">
                    <EmptyState message={t('surveys.survey_not_found')} size="lg" />
                </Card>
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
                <Card variant="surface">
                    <EmptyState icon={MessageSquareText} message={t('surveys.no_questions')} size="lg" />
                </Card>
            ) : (
                <SurveyQuestionResults questions={questions} />
            )}
        </div>
    );
};

export default SurveyAnswersDetailPage;
