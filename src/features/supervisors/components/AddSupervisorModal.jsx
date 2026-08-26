import React, { useState } from 'react';
import api from '../../../services/api';
import { useTranslation } from 'react-i18next';
import { UserPlus, Loader2, CheckCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';

const AddSupervisorModal = ({ isOpen, onClose, onRefresh }) => {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        Full_name: '',
        email: '',
        password: '',
    });

    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setStatus({ type: '', message: '' });

        try {
            const response = await api.post(
                '/CreateAcoountSupervisore',
                {
                    Full_name: formData.Full_name,
                    email: formData.email,
                    password: formData.password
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
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={t('supervisors.add_modal_title')}
            icon={UserPlus}
            iconSize={18}
            headerVariant="mint"
            headerPadding="p-4"
            bodyClassName="p-0"
            closeIconSize={20}
            panelClassName="shadow-2xl"
        >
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
        </Modal>
    );
};

export default AddSupervisorModal;