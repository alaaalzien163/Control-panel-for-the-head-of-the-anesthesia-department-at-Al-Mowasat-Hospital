import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, ArrowRight, Key, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import { forgotPassword } from '../../../services/authService';

const ForgotPasswordForm = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setMessage(null);
        setIsLoading(true);

        try {
            const data = await forgotPassword(email);
            if (data.status === true) {
                setMessage(data.message || t('auth.reset_sent'));
            } else {
                setError(data.message || t('auth.reset_failed'));
            }
        } catch (err) {
            setError(err.response?.data?.message || t('auth.server_error'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div dir={i18n.dir()} className="flex flex-col items-center w-full max-w-sm mx-auto">
            {/* أيقونة المفتاح العلوية */}
            <div className="w-12 h-12 bg-[#E9F3ED] dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                <Key size={24} className="text-[#5D8E74] dark:text-green-400" />
            </div>

            {/* النصوص التوضيحية */}
            <p className="text-gray-400 dark:text-gray-500 text-[11px] text-center leading-relaxed mb-5 px-4">
                {t('auth.forgot_description')}
            </p>

            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
                {message && (
                    <div className="bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 p-3 rounded-lg text-xs font-bold border border-green-200 dark:border-green-700 text-center">
                        {message}
                    </div>
                )}
                {error && (
                    <div className="bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 p-3 rounded-lg text-xs font-bold border border-red-100 dark:border-red-800 text-center">
                        {error}
                    </div>
                )}

                <Input
                    label={t('auth.email_username')}
                    icon={Mail}
                    placeholder={t('auth.email_placeholder')}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <Button type="submit" disabled={isLoading} icon={isLoading ? Loader2 : undefined} className={isLoading ? "animate-pulse opacity-70" : ""}>
                    {isLoading ? t('auth.sending') : t('auth.send_reset_link')}
                </Button>

                {/* خط فاصل */}
                <div className="h-[1px] bg-gray-200 dark:bg-gray-600 w-full mt-3"></div>

                {/* زر العودة */}
                <button
                    onClick={() => navigate('/login')}
                    className="flex items-center justify-center gap-1.5 text-[#5D8E74] dark:text-green-400 text-xs font-bold mt-1 hover:underline"
                >
                    {t('auth.back_to_login')}
                    <ArrowRight size={14} />
                </button>
            </form>
        </div>
    );
};

export default ForgotPasswordForm;
