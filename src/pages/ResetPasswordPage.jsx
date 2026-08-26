import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, ShieldCheck, ChevronLeft, Loader2 } from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { resetPassword } from '../services/authService';

const ResetPasswordPage = () => {
    const { t, i18n } = useTranslation();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    const handleReset = async (e) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        if (password !== confirmPassword) {
            setError(t('auth.password_mismatch'));
            return;
        }

        if (!token) {
            setError(t('auth.invalid_token'));
            return;
        }

        setIsLoading(true);

        try {
            const data = await resetPassword(token, password, confirmPassword);
            if (data.status === true) {
                setMessage(data.message || t('auth.reset_success'));
                setTimeout(() => navigate('/login'), 2000);
            } else {
                setError(data.message || t('auth.reset_failed_error'));
            }
        } catch (err) {
            setError(err.response?.data?.message || t('auth.server_error'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.div
            key="reset-password"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="min-h-screen flex items-center justify-center bg-[#F8FAF9] dark:bg-gray-900 p-4" dir={i18n.dir()}
        >
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="bg-[#E9F3ED] dark:bg-green-900/30 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-[#5D8E74] dark:text-green-400">
                        <ShieldCheck size={28} />
                    </div>
                    <h2 className="text-2xl font-bold text-[#3D4B63] dark:text-gray-100 mb-2">{t('auth.reset_title')}</h2>
                </div>

                <form onSubmit={handleReset} className="space-y-5">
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
                        label={t('auth.new_password')}
                        icon={Lock}
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <Input
                        label={t('auth.confirm_password')}
                        icon={Lock}
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />

                    <Button type="submit" disabled={isLoading} icon={isLoading ? Loader2 : ChevronLeft} className={isLoading ? "animate-pulse opacity-70" : ""}>
                        {isLoading ? t('auth.updating') : t('auth.update_button')}
                    </Button>
                </form>
            </div>
        </motion.div>
    );
};

export default ResetPasswordPage;
