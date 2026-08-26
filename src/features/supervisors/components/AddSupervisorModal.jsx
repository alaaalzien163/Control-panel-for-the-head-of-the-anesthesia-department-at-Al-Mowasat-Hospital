import React, { useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { X, UserPlus, Loader2, CheckCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';

const AddSupervisorModal = ({ isOpen, onClose, onRefresh }) => {
    const { t, i18n } = useTranslation();
    const [formData, setFormData] = useState({
        Full_name: '',
        email: '',
        password: '',
    });

    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });

    if (!isOpen) return null;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setStatus({ type: '', message: '' });

        const token = localStorage.getItem('adminToken');

        try {
            const response = await axios.post(
                'https://anesthesia-gate.com/api/CreateAcoountSupervisore',
                {
                    Full_name: formData.Full_name,
                    email: formData.email,
                    password: formData.password
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json'
                    }
                }
            );

            if (response.data) {
                setStatus({ type: 'success', message: t('supervisors.success_message') });
                setFormData({ Full_name: '', email: '', password: '' });
                if (onRefresh) onRefresh();

                setTimeout(() => {
                    onClose();
                    setStatus({ type: '', message: '' });
                }, 2000);
            }
        } catch (err) {
            console.error("Create Supervisor Error:", err);

            if (err.response?.status === 401) {
                setStatus({ type: 'error', message: t('supervisors.session_expired') });
            } else if (err.response?.status === 422) {
                const errors = err.response?.data?.errors;
                if (errors) {
                    const messages = Object.values(errors).flat().join('، ');
                    setStatus({ type: 'error', message: messages });
                } else {
                    setStatus({ type: 'error', message: err.response?.data?.message || t('supervisors.invalid_data') });
                }
            } else {
                const errorMsg = err.response?.data?.message || t('supervisors.general_error');
                setStatus({ type: 'error', message: errorMsg });
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" dir={i18n.dir()}>
            <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-xl shadow-2xl overflow-hidden border border-emerald-50 dark:border-gray-700">
                <div className="bg-[#E9F3ED] dark:bg-green-900/30 p-4 flex justify-between items-center border-b border-emerald-100 dark:border-gray-700">
                    <div className="flex items-center gap-2 text-[#3D4B63] dark:text-gray-100">
                        <UserPlus size={18} className="text-[#5D8E74] dark:text-green-400" />
                        <h3 className="font-bold text-sm">{t('supervisors.add_modal_title')}</h3>
                    </div>
                    <button onClick={onClose} className="text-gray-400 dark:text-gray-500 hover:text-red-500 transition-colors"><X size={20} /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    {status.message && (
                        <div className={`p-3 rounded-lg text-xs font-bold flex items-center gap-2 ${status.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400'}`}>
                            {status.type === 'success' && <CheckCircle size={14} />}
                            {status.message}
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mr-1">{t('supervisors.full_name')}</label>
                        <input
                            name="Full_name"
                            value={formData.Full_name}
                            onChange={handleChange}
                            required
                            type="text"
                            placeholder={t('supervisors.full_name_placeholder')}
                            className="w-full p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg outline-none focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-500 text-xs text-[#3D4B63] dark:text-gray-100"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mr-1">{t('supervisors.email_label')}</label>
                            <input
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                type="email"
                                placeholder={t('supervisors.email_placeholder')}
                                className="w-full p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg outline-none focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-500 text-xs text-[#3D4B63] dark:text-gray-100"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mr-1">{t('supervisors.temp_password')}</label>
                            <input
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                type="password"
                                placeholder="••••••••"
                                className="w-full p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg outline-none focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-500 text-xs text-[#3D4B63] dark:text-gray-100"
                            />
                        </div>
                    </div>

                    <div className="pt-3 flex gap-2">
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 py-2 text-xs flex justify-center items-center gap-2"
                        >
                            {isLoading ? <Loader2 size={16} className="animate-spin" /> : t('supervisors.confirm_add')}
                        </Button>
                        <button
                            onClick={onClose}
                            type="button"
                            disabled={isLoading}
                            className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-lg text-xs font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all disabled:opacity-50"
                        >
                            {t('supervisors.cancel')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddSupervisorModal;