import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Camera, Save, Loader2, User, CheckCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';
import AuthImage from '../../../components/ui/AuthImage';

const BASE_URL = 'https://anesthesia-gate.com';

const ProfileForm = ({ isEditing, existingProfile, onSaveSuccess }) => {
    const { t, i18n } = useTranslation();
    const [imageFile, setImageFile] = useState(null);
    // For newly picked local files we store a blob URL; for existing server images
    // we store the full URL and let AuthImage fetch it with the token.
    const [imagePreview, setImagePreview] = useState(
        existingProfile?.img ? `${BASE_URL}/storage/${existingProfile.img}` : null
    );
    const [isLocalPreview, setIsLocalPreview] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const token = localStorage.getItem('adminToken');

    // معالجة اختيار صورة
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            setIsLocalPreview(true);
        }
    };

    // إرسال البيانات للسيرفر
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });

        if (!imageFile && !isEditing) {
            setMessage({ type: 'error', text: t('profile.photo_required') });
            setIsLoading(false);
            return;
        }

        try {
            const formData = new FormData();
            if (imageFile) {
                formData.append('img', imageFile);
            }

            // تحديد الرابط حسب الحالة (إنشاء أو تعديل)
            const url = isEditing
                ? `${BASE_URL}/api/adminProfileUpdate`
                : `${BASE_URL}/api/adminProfile`;

            const response = await axios.post(url, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                },
            });

            // استخراج بيانات الملف الشخصي من الاستجابة بمرونة:
            // بعض نقاط النهاية تعيد { profile } وبعضها يعيد { data: { profile } }
            const profileData =
                response.data?.profile ||
                response.data?.data?.profile ||
                response.data?.data;

            // حفظ معرّفات الملف الشخصي من استجابة السيرفر
            // - adminProfileId: هو id الملف الشخصي المطلوب في رابط /showAdminProfile/{id}
            // - adminUserId: هو رقم المستخدم الحقيقي (رقم التوكن ≠ رقم المستخدم)
            if (profileData?.id) {
                localStorage.setItem('adminProfileId', profileData.id);
            }
            if (profileData?.user_id) {
                localStorage.setItem('adminUserId', profileData.user_id);
            }

            setMessage({
                type: 'success',
                text: isEditing ? t('profile.update_success') : t('profile.create_success')
            });

            // بعد ثانيتين نعود لصفحة العرض مع تمرير بيانات الملف المحفوظ مباشرة
            setTimeout(() => {
                if (onSaveSuccess) onSaveSuccess(profileData);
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
                {/* قسم الصورة الشخصية */}
                <div className="flex flex-col items-center gap-4">
                    <div className="relative group">
                        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#E9F3ED] dark:border-green-900/30 shadow-sm bg-gray-50 dark:bg-gray-700/50 flex items-center justify-center">
                            {imagePreview ? (
                                isLocalPreview ? (
                                    // Newly selected local file — plain img is fine
                                    <img
                                        src={imagePreview}
                                        className="w-full h-full object-cover"
                                        alt="Profile"
                                    />
                                ) : (
                                    // Existing server image — fetch with Bearer token
                                    <AuthImage
                                        src={imagePreview}
                                        className="w-full h-full object-cover"
                                        fallbackSize={48}
                                        fallbackClassName="text-gray-300 dark:text-gray-500"
                                    />
                                )
                            ) : (
                                <User size={48} className="text-gray-300 dark:text-gray-500" />
                            )}
                        </div>
                        <label className="absolute bottom-0 right-0 bg-[#3A7057] dark:bg-green-600 text-white p-2 rounded-full cursor-pointer hover:scale-110 transition-transform shadow-md">
                            <Camera size={18} />
                            <input
                                type="file"
                                className="hidden"
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                        </label>
                    </div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">
                        {isEditing ? t('profile.change_photo') : t('profile.choose_photo')}
                    </p>
                </div>

                {/* معلومات إضافية إذا كان يوجد بروفايل */}
                {existingProfile && (
                    <div className="text-center">
                        <p className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">
                            {existingProfile.user?.Full_name || t('profile.user_label')}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{t('profile.user_id_display', { id: existingProfile.user_id })}</p>
                    </div>
                )}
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
