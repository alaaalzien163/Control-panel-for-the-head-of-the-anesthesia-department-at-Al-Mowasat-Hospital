import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Mail, Lock, ChevronLeft, Loader2, Eye, EyeOff } from 'lucide-react';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import logo from '../../../assets/logo.svg';

const LoginForm = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();

    // تعريف حالات المدخلات والخطأ والتحميل
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const response = await axios.post('https://anesthesia-gate.com/api/loginAdmin', {
                email: email,
                password: password
            });

            // نتحقق من أن حالة الاستجابة true ووجود التوكن
            if (response.data && response.data.status === true && response.data.data && response.data.data.token) {
                const token = response.data.data.token;

                // تخزين التوكن
                localStorage.setItem('adminToken', token);

                // لا نستخرج أي معرّف من التوكن نفسه: الرقم قبل | هو معرّف سجل التوكن
                // وليس معرّف المستخدم ولا معرّف الملف الشخصي.
                // نقرأ المعرّفات الحقيقية من بيانات رد تسجيل الدخول إن كانت موجودة.
                const loginData = response.data?.data;
                const profile = loginData?.profile || loginData?.admin_profile;
                const user = loginData?.user || loginData?.user_data;
                if (profile?.id) {
                    localStorage.setItem('adminProfileId', profile.id);
                }
                if (user?.id) {
                    localStorage.setItem('adminUserId', user.id);
                }

                // نجاح الدخول
                navigate('/dashboard');
            } else {
                // في حال أرسل السيرفر بيانات غير صحيحة
                setError(response.data.message || t('auth.invalid_credentials'));
            }

        } catch (err) {
            // في حال فشل الاتصال أو أرسل السيرفر كود خطأ (401, 404, 500)
            console.error("Login Error:", err);
            const errorMessage = err.response?.data?.message || t('auth.server_error');
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form dir={i18n.dir()} onSubmit={handleSubmit} className="flex flex-col gap-5 w-full max-w-sm mx-auto">
            <div className="flex flex-col items-center gap-3 mb-3">
                <div className="w-16 h-16 bg-[#5D8E74] dark:bg-green-600 rounded-lg flex items-center justify-center p-2 overflow-hidden shadow-sm">
                    <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                </div>
                <h2 className="text-lg font-bold text-[#333] dark:text-gray-100">{t('auth.login_title')}</h2>
            </div>

            {/* عرض رسالة الخطأ إن وجدت */}
            {error && (
                <div className="bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 p-3 rounded-lg text-xs font-bold border border-red-100 dark:border-red-800 animate-pulse">
                    {error}
                </div>
            )}

            <Input
                label={t('auth.email_label')}
                icon={Mail}
                placeholder="admin@ddi.gov.org"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <Input
                label={t('auth.password_label')}
                icon={Lock}
                placeholder="........"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />
            <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="-mt-3 self-end flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                aria-label={showPassword ? t('auth.hide_password') : t('auth.show_password')}
            >
                {showPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                {showPassword ? t('auth.hide_password') : t('auth.show_password')}
            </button>

            <div className="flex justify-between items-center text-xs font-medium">
                <button
                    type="button"
                    onClick={() => navigate('/forgot-password')}
                    className="text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                    {t('auth.forgot_password')}
                </button>
                <label className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 cursor-pointer">
                    <span>{t('auth.remember_me')}</span>
                    <input type="checkbox" className="accent-emerald-600 w-3 h-3" />
                </label>
            </div>

            <Button
                type="submit"
                disabled={isLoading}
                icon={isLoading ? Loader2 : ChevronLeft}
                className={isLoading ? "animate-pulse opacity-70" : ""}
            >
                {isLoading ? t('auth.verifying') : t('auth.login_button')}
            </Button>
        </form>
    );
};

export default LoginForm;
