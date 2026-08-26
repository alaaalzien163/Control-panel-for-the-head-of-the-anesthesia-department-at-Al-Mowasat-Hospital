import React from 'react';
import { motion } from 'framer-motion';
import ForgotPasswordForm from '../features/authentication/components/ForgotPasswordForm';

const ForgotPasswordPage = () => {
    return (
        <motion.div
            key="forgot-password"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="min-h-screen w-full bg-[#E9F3ED] dark:bg-gray-900 flex items-center justify-center p-4"
        >
            <div className="bg-white dark:bg-gray-800 p-8 md:p-10 rounded-2xl shadow-xl w-full max-w-[450px] border border-gray-100 dark:border-gray-700">
                <ForgotPasswordForm />
            </div>
        </motion.div>
    );
};

export default ForgotPasswordPage;