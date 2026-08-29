import React, { useState } from 'react';
import { Calendar, MapPin, PlusCircle, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../../../services/api';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import { useToast } from '../../../hooks/useToast';

const AddActivityForm = ({ onCreated }) => {
    const { t, i18n } = useTranslation();
    const { showToast } = useToast();
    const [formData, setFormData] = useState({
        title: '',
        worksop_palce: '',
        description: '',
        workshop_date: ''
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem('adminToken');

        if (!token) {
            showToast(t('logbook.no_token'), 'error');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post(
                '/add/workshop',
                formData,
                {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.status === "success") {
                showToast(t('logbook.success_message'), 'success');
                setFormData({
                    title: '',
                    worksop_palce: '',
                    description: '',
                    workshop_date: ''
                });
                // نُبلّغ الصفحة الأم لتُحدّث قائمة الأنشطة بدون إعادة تحميل الصفحة
                if (onCreated) onCreated();
            }
        } catch (error) {
            console.error("خطأ في إضافة النشاط:", error);
            if (error.response && error.response.status === 401) {
                showToast(t('logbook.session_expired'), 'error');
            } else {
                showToast(error.response?.data?.message || t('logbook.server_error'), 'error');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex-1" dir={i18n.dir()}>
            <div className="mb-5">
                <h3 className="text-[#3D4B63] dark:text-gray-100 font-bold text-sm flex items-center gap-1.5">
                    <PlusCircle size={16} className="text-[#5D8E74] dark:text-green-400" />
                    {t('logbook.activity_details')}
                </h3>
                <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-1">
                    {t('logbook.activity_subtitle')}
                </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
                <Input
                    label={t('logbook.activity_title')}
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder={t('logbook.title_placeholder')}
                    required
                />

                <Input
                    label={t('logbook.activity_place')}
                    name="worksop_palce"
                    value={formData.worksop_palce}
                    onChange={handleChange}
                    icon={MapPin}
                    placeholder={t('logbook.place_placeholder')}
                    required
                />

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300">{t('logbook.description_label')}</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="3"
                        placeholder={t('logbook.description_placeholder')}
                        className="w-full p-2 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#3D4B63] dark:text-gray-100 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-600 dark:focus:ring-green-500 transition-all text-right text-xs"
                        required
                    ></textarea>
                </div>

                <Input
                    label={t('logbook.date_label')}
                    name="workshop_date"
                    type="date"
                    value={formData.workshop_date}
                    onChange={handleChange}
                    icon={Calendar}
                    required
                />

                <div className="pt-3">
                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-fit px-8 py-2 flex items-center gap-2"
                    >
                        {loading && <Loader2 size={14} className="animate-spin" />}
                        {loading ? t('logbook.publishing') : t('logbook.publish')}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default AddActivityForm;