import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Send, Loader2, BarChart3 } from 'lucide-react';
import BackButton from '../components/ui/BackButton';
import SurveyTable from '../features/surveys/components/SurveyTable';
import SurveyBuilderModal from '../features/surveys/components/CreateSurveyModals';

const SurveysPage = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [surveys, setSurveys] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSurveys = async () => {
            const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
            try {
                const response = await axios.get('https://anesthesia-gate.com/api/show/all/survy', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });
                if (Array.isArray(response.data.data)) {
                    const locale = i18n.language === 'ar' ? 'ar-EG' : 'en-US';
                    const mapped = response.data.data.map((item) => ({
                        id: item.id,
                        title: item.title,
                        description: item.description,
                        date: item.created_at
                            ? new Date(item.created_at).toLocaleDateString(locale, {
                                day: 'numeric', month: 'long', year: 'numeric'
                            })
                            : '',
                        audience: item.type === 'medical_state' ? t('surveys.student_audience') : t('surveys.supervisor_audience'),
                        progress: 0,
                        responses: t('surveys.responses_count', { current: 0, total: 0 }),
                        status: t('surveys.status_active'),
                        statusColor: 'bg-indigo-500',
                    }));
                    setSurveys(mapped);
                }
            } catch (error) {
                console.error("خطأ في جلب الاستطلاعات:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSurveys();
    }, [t, i18n.language]);

    // دالة تُستدعى عند إنشاء استطلاع جديد من الـ API
    const handleSurveyCreated = (newSurvey) => {
        const locale = i18n.language === 'ar' ? 'ar-EG' : 'en-US';
        const formatted = {
            id: newSurvey.ID || newSurvey.id,
            title: newSurvey.title,
            date: newSurvey.created_at
                ? new Date(newSurvey.created_at).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
                : '',
            audience: newSurvey.type === 'medical_state' ? t('surveys.student_audience') : t('surveys.supervisor_audience'),
            progress: 0,
            responses: "0 من 0",
            status: t('surveys.status_active'),
            statusColor: "bg-indigo-500",
        };
        setSurveys(prev => [formatted, ...prev]);
    };

    return (
        <div className="max-w-6xl mx-auto" dir={i18n.dir()}>
            <BackButton to="/dashboard" className="mb-3" />
            {/* القسم العلوي: العنوان والزر */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                <div className="text-right">
                    <h2 className="text-3xl font-bold text-[#3D4B63] dark:text-gray-100 mb-2">{t('surveys.page_title')}</h2>
                    <p className="text-gray-400 dark:text-gray-500 text-sm leading-relaxed">
                        {t('surveys.page_subtitle')}
                    </p>
                </div>

                <div className="w-full md:w-auto flex gap-3">
                    <button
                        onClick={() => navigate('/survey-answers')}
                        className="flex items-center justify-center gap-2 bg-white dark:bg-gray-700 text-[#5D8E74] dark:text-green-400 border border-[#5D8E74] dark:border-green-600 px-6 py-3 rounded-xl text-sm font-bold hover:bg-[#E9F3ED] dark:hover:bg-gray-600 transition-all shadow-sm group"
                    >
                        <BarChart3 size={18} />
                        {t('surveys.view_answers')}
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center justify-center gap-2 bg-[#5D8E74] dark:bg-green-600 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-[#4a735d] dark:hover:bg-green-700 transition-all shadow-sm group"
                    >
                        <Send size={18} className="group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
                        {t('surveys.create_button')}
                    </button>
                </div>
            </div>

            {/* جدول عرض الاستطلاعات الحالية */}
            <div className="mt-4">
                {isLoading ? (
                    <div className="flex justify-center items-center gap-2 py-12 text-gray-400 dark:text-gray-500 text-xs">
                        <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={20} />
                        {t('surveys.loading')}
                    </div>
                ) : (
                    <SurveyTable surveys={surveys} />
                )}
            </div>

            {/* النافذة المنبثقة التفاعلية (Survey Builder) */}
            <SurveyBuilderModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSurveyCreated={handleSurveyCreated}
            />
        </div>
    );
};

export default SurveysPage;
