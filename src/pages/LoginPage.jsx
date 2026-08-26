import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import LoginForm from '../features/authentication/components/LoginForm';

const LoginPage = () => {
    const { i18n } = useTranslation();
    const { isDark, toggleTheme } = useTheme();

    const toggleLanguage = () => {
        i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar');
    };

    return (
        <motion.div
            key="login"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="min-h-screen w-full bg-[#E9F3ED] dark:bg-gray-900 flex items-center justify-center p-4 relative"
        >
            <div className="absolute top-4 ltr:right-4 rtl:left-4 flex items-center gap-3">
                <button
                    onClick={toggleTheme}
                    className="text-[#5D8E74] dark:text-green-400 hover:text-[#3D4B63] dark:hover:text-gray-100 transition-colors"
                    title={isDark ? 'Light Mode' : 'Dark Mode'}
                >
                    {isDark ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <div className="h-5 w-[1px] bg-gray-300 dark:bg-gray-600"></div>
                <button
                    onClick={toggleLanguage}
                    className="text-sm font-bold text-[#5D8E74] dark:text-green-400 hover:text-[#3D4B63] dark:hover:text-gray-100 transition-colors"
                >
                    {i18n.language === 'ar' ? 'English' : 'العربية'}
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 md:p-10 rounded-xl shadow-lg w-full max-w-[450px]">
                <LoginForm />
            </div>
        </motion.div>
    );
};

export default LoginPage;