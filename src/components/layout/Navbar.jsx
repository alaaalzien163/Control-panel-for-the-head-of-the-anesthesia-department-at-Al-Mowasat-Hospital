import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bell, Menu, User, Sun, Moon } from 'lucide-react';
import logo from '../../assets/logo.svg';
import { useTheme } from '../../hooks/useTheme';

const Navbar = ({ onMenuClick }) => {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const { isDark, toggleTheme } = useTheme();

    const toggleLanguage = () => {
        i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar');
    };

    return (
        <header className="h-14 bg-[#e6f4eb] dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-40">
            <div className="flex items-center gap-2">
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-1.5 rounded-lg text-[#3D4B63] dark:text-gray-100 hover:bg-white/60 dark:hover:bg-gray-700 transition-colors"
                >
                    <Menu size={20} />
                </button>
                <div className="w-9 h-9 bg-[#5D8E74] dark:bg-green-600 rounded-lg flex items-center justify-center p-1 overflow-hidden shadow-sm">
                    <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                </div>
                <h1 className="text-[#3D4B63] dark:text-gray-100 font-bold text-sm lg:text-base">{t('navbar.title')}</h1>
            </div>

            <div className="flex items-center gap-3 lg:gap-4">
                <div
                    onClick={() => navigate('/profile')}
                    className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                >
                    <div className="w-8 h-8 rounded-full border border-[#5D8E74] dark:border-green-500 bg-[#E9F3ED] dark:bg-green-900/30 flex items-center justify-center">
                        <User size={16} className="text-[#5D8E74] dark:text-green-400" />
                    </div>
                </div>
                <div className="h-6 w-[1px] bg-gray-200 dark:bg-gray-600"></div>
                <button
                    onClick={toggleTheme}
                    className="text-[#5D8E74] dark:text-green-400 hover:text-[#3D4B63] dark:hover:text-gray-100 transition-colors"
                    title={isDark ? 'Light Mode' : 'Dark Mode'}
                >
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <div className="h-6 w-[1px] bg-gray-200 dark:bg-gray-600"></div>
                <button onClick={toggleLanguage} className="text-sm font-bold text-[#5D8E74] dark:text-green-400 hover:text-[#3D4B63] dark:hover:text-gray-100 transition-colors">
                    {i18n.language === 'ar' ? t('navbar.english') : t('navbar.arabic')}
                </button>
            </div>
        </header>
    );
};

export default Navbar;