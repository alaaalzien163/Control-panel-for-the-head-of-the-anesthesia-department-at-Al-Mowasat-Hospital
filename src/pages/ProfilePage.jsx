import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import { Edit3, ArrowRight, Loader2 } from 'lucide-react';
import BackButton from '../components/ui/BackButton';
import ProfileForm from '../features/profile/components/ProfileForm';

const ProfilePage = () => {
    const { t, i18n } = useTranslation();
    const [isEditMode, setIsEditMode] = useState(false);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    // هل نجحنا في جلب ملف شخصي مرة واحدة على الأقل؟
    // يفرّق بين "لا يوجد ملف بعد" و"المعرّف المخزّن أصبح خاطئاً".
    const hadProfileRef = useRef(false);

    const fetchProfile = useCallback(async () => {
        // رابط /api/showAdminProfile/{id} يتطلب معرّف الملف الشخصي (profile.id)
        // وليس رقم المستخدم (user_id) وليس رقم التوكن.
        const profileId = localStorage.getItem('adminProfileId');
        const token = localStorage.getItem('adminToken');

        if (!token) {
            setLoading(false);
            return;
        }

        // لا يوجد معرّف ملف معروف بعد: نعرض نموذج الإنشاء بدلاً من إرسال طلب بمعرّف خاطئ.
        if (!profileId) {
            setProfile(null);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const response = await api.get(`/showAdminProfile/${profileId}`);
            const fetched = response.data?.data?.profile || null;

            if (fetched) {
                hadProfileRef.current = true;
                setProfile(fetched);
                if (fetched.id) {
                    localStorage.setItem('adminProfileId', fetched.id);
                }
            } else {
                setProfile(null);
            }
        } catch (err) {
            if (err.response?.status === 404) {
                if (hadProfileRef.current) {
                    // كان الملف موجوداً ثم صار الطلب يرجع 404: المعرّف المخزّن خاطئ.
                    // لا نُفرغ البيانات لئلا تظهر واجهة الإنشاء فوق ملف موجود فعلاً على السيرفر.
                    setError(t('profile.stale_id_error'));
                } else {
                    // لا يوجد ملف شخصي لهذا الحساب: هذا سلوك متوقع ويُظهر نموذج الإنشاء.
                    setProfile(null);
                }
            } else {
                console.error('Fetch profile error:', err);
                setError(t('profile.fetch_error'));
            }
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    // بعد الحفظ نعيد الجلب دائماً: السيرفر هو المصدر الوحيد للبيانات،
    // ولا نعتمد على شكل رد الإنشاء/التعديل.
    const handleSaveSuccess = () => {
        setIsEditMode(false);
        fetchProfile();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64" dir={i18n.dir()}>
                <Loader2 className="animate-spin text-[#5D8E74] dark:text-green-400" size={32} />
                <span className="mr-3 text-gray-500 dark:text-gray-400 font-medium text-sm">{t('profile.loading')}</span>
            </div>
        );
    }
    return (
        <>
            <BackButton to="/dashboard" className="mb-2" />
            <div className="space-y-6" dir={i18n.dir()}>
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-[#3D4B63] dark:text-gray-100">{t('profile.page_title')}</h2>
                    <p className="text-gray-400 dark:text-gray-500 text-xs">{t('profile.page_subtitle')}</p>
                </div>
                {profile && (
                    <button
                        onClick={() => setIsEditMode(!isEditMode)}
                        className="flex items-center gap-2 text-[#3A7057] dark:text-green-400 font-bold text-sm bg-emerald-50 dark:bg-green-900/30 px-4 py-2 rounded-xl hover:bg-emerald-100 dark:hover:bg-green-900/50 transition-colors"
                    >
                        {isEditMode ? <><ArrowRight size={18} /> {t('profile.back_to_view')}</> : <><Edit3 size={18} /> {t('profile.edit_data')}</>}
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 p-4 rounded-xl text-xs font-bold border border-red-100 dark:border-red-800">
                    {error}
                </div>
            )}

            <div className="mt-8">
                {!profile ? (
                    <ProfileForm
                        isEditing={false}
                        onSaveSuccess={handleSaveSuccess}
                    />
                ) : isEditMode ? (
                    <ProfileForm
                        isEditing={true}
                        existingProfile={profile}
                        onSaveSuccess={handleSaveSuccess}
                    />
                ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-10 shadow-sm border border-gray-50 dark:border-gray-700 flex flex-col items-center text-center">
                        <h3 className="text-xl font-bold text-[#3D4B63] dark:text-gray-100">
                            {profile.user?.Full_name || t('profile.no_name')}
                        </h3>
                        <p className="text-[#5D8E74] dark:text-green-400 font-medium text-sm mb-6">{t('profile.role')}</p>

                        <div className="grid grid-cols-2 gap-8 w-full max-w-2xl text-right">
                            {/* رابط العرض لا يُعيد رقم الهاتف حالياً، فنُظهر الصف عند توفره فقط */}
                            {profile.user?.phone_number && (
                                <div className="space-y-1">
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">{t('profile.phone_number')}</p>
                                    <p className="text-sm font-medium text-[#3D4B63] dark:text-gray-100" dir="ltr">{profile.user.phone_number}</p>
                                </div>
                            )}
                            <div className="space-y-1">
                                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">{t('profile.user_number')}</p>
                                <p className="text-sm font-medium text-[#3D4B63] dark:text-gray-100">{profile.user_id}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">{t('profile.profile_number')}</p>
                                <p className="text-sm font-medium text-[#3D4B63] dark:text-gray-100">{profile.id}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
        </>
    );
};
export default ProfilePage;
