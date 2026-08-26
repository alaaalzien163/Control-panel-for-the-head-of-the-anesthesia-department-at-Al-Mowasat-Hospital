import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../../services/api';
import { Save, Loader2, CheckCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';

const ProfileForm = ({ isEditing, existingProfile, onSaveSuccess }) => {
    const { t, i18n } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [fullName, setFullName] = useState(existingProfile?.user?.Full_name || '');
    const [phoneNumber, setPhoneNumber] = useState(existingProfile?.user?.phone_number || '');

    // إرسال البيانات للسيرفر (الإنشاء والتعديل يستخدمان الحقول نفسها)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });

        if (!fullName.trim()) {
            setMessage({ type: 'error', text: t('profile.validation_full_name') });
            setIsLoading(false);
            return;
        }

        try {
            const formData = new FormData();
            formData.append('Full_name', fullName.trim());
            // رابط العرض /showAdminProfile لا يُعيد رقم الهاتف، لذلك يبدأ الحقل فارغاً دائماً.
            // نرسله فقط عند كتابة قيمة، حتى لا يمسح الرقم المحفوظ على السيرفر.
            if (phoneNumber.trim()) {
                formData.append('phone_number', phoneNumber.trim());
            }

            const url = isEditing ? '/adminProfileUpdate' : '/adminProfile';
            const response = await api.post(url, formData);

            // نقبل معرّف الملف الشخصي من موضع صريح اسمه profile فقط.
            // الاعتماد على response.data.data مباشرةً كان يخزّن معرّفاً خاطئاً (رقم المستخدم مثلاً)
            // في adminProfileId، فيفشل /showAdminProfile/{id} بـ 404 وتظهر واجهة الإنشاء من جديد.
            const savedProfile = response.data?.data?.profile || response.data?.profile || null;

            if (isEditing) {
                // التعديل لا يغيّر معرّف الملف الشخصي أبداً، فلا نلمس adminProfileId هنا.
                if (savedProfile?.user_id) {
                    localStorage.setItem('adminUserId', savedProfile.user_id);
                }
            } else {
                // الإنشاء: بدون المعرّف الجديد لا يمكن جلب الملف لاحقاً، فنُبلغ بالخطأ بدل الفشل الصامت.
                if (!savedProfile?.id) {
                    setMessage({ type: 'error', text: t('profile.missing_id_error') });
                    setIsLoading(false);
                    return;
                }
                localStorage.setItem('adminProfileId', savedProfile.id);
                if (savedProfile.user_id) {
                    localStorage.setItem('adminUserId', savedProfile.user_id);
                }
            }

            setMessage({
                type: 'success',
                text: isEditing ? t('profile.update_success') : t('profile.create_success')
            });

            // نعيد الجلب من السيرفر بعد الحفظ ليكون هو المصدر الوحيد للبيانات
            setTimeout(() => {
                if (onSaveSuccess) onSaveSuccess();
            }, 1500);

        } catch (err) {
            console.error('Profile save error:', err);
            setMessage({
                type: 'error',
                text: err.response?.data?.message || t('profile.save_error')
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-sm border border-gray-50 dark:border-gray-700 max-w-4xl mx-auto" dir={i18n.dir()}>
            {/* رسائل النجاح/الخطأ */}
            {message.text && (
                <div className={`p-4 rounded-xl text-xs font-bold mb-6 flex items-center gap-2 ${
                    message.type === 'success'
                        ? 'bg-emerald-50 dark:bg-green-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-green-700'
                        : 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 border border-red-100 dark:border-red-800'
                }`}>
                    {message.type === 'success' && <CheckCircle size={16} />}
                    {message.text}
                </div>
            )}

            <div className="flex flex-col items-center gap-6">
                {/* رقم المستخدم الحالي */}
                {existingProfile && (
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                        {t('profile.user_id_display', { id: existingProfile.user_id })}
                    </p>
                )}

                <div className="w-full max-w-md space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="profile-full-name" className="block text-[10px] font-bold text-gray-500 dark:text-gray-400">
                            {t('profile.full_name')}
                        </label>
                        <input
                            id="profile-full-name"
                            name="Full_name"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder={t('profile.full_name_placeholder')}
                            className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-500 text-xs text-[#3D4B63] dark:text-gray-100"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="profile-phone-number" className="block text-[10px] font-bold text-gray-500 dark:text-gray-400">
                            {t('profile.phone_number')}
                        </label>
                        <input
                            id="profile-phone-number"
                            name="phone_number"
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder={t('profile.phone_number_placeholder')}
                            className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-500 text-xs text-[#3D4B63] dark:text-gray-100"
                        />
                        {isEditing && (
                            <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed">
                                {t('profile.phone_hint')}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-8 flex justify-center">
                <Button
                    type="submit"
                    icon={isLoading ? Loader2 : Save}
                    disabled={isLoading}
                    className={`px-10 py-3 ${isLoading ? 'animate-pulse opacity-70' : ''}`}
                >
                    {isLoading
                        ? t('profile.saving')
                        : isEditing ? t('profile.save_changes') : t('profile.create_profile')
                    }
                </Button>
            </div>
        </form>
    );
};

export default ProfileForm;
