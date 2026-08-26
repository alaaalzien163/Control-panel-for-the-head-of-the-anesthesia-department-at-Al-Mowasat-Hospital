import React, { useState } from 'react';
import axios from 'axios';
import {
    LayoutDashboard, Users, ClipboardCheck, GraduationCap, Stethoscope,
    UserCircle, CalendarDays, FileText, PlusCircle, Settings, LogOut, X, Loader2, MessageSquareWarning
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const menuItems = [
    { icon: LayoutDashboard, textKey: "sidebar.dashboard", path: "/dashboard" },
    { icon: Users, textKey: "sidebar.students", path: "/students/overview" },
    { icon: ClipboardCheck, textKey: "sidebar.survey", path: "/survey" },
    { icon: GraduationCap, textKey: "sidebar.workshops", path: "/workshops" },
    { icon: UserCircle, textKey: "sidebar.supervisors", path: "/supervisors" },
    { icon: CalendarDays, textKey: "sidebar.shifts", path: "/shifts" },
    { icon: Stethoscope, textKey: "sidebar.internships", path: "/internships" },
    { icon: MessageSquareWarning, textKey: "sidebar.complaints", path: "/complaints" },
    { icon: PlusCircle, textKey: "sidebar.infrastructure", path: "/infrastructure" },
];

const Sidebar = ({ isOpen, onClose }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        const token = localStorage.getItem('adminToken');
        setIsLoggingOut(true);

        try {
            await axios.post('https://anesthesia-gate.com/api/logout', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error("Logout Error:", error);
        } finally {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminUserId');
            localStorage.removeItem('adminProfileId');
            navigate('/login');
            setIsLoggingOut(false);
            if (onClose) onClose();
        }
    };

    return (
        <aside
            className={`
                bg-[#e6f4eb] dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col overflow-y-auto
                transition-transform duration-300 ease-in-out
                fixed top-0 right-0 h-full w-64 z-40
                lg:relative lg:translate-x-0 lg:w-56 lg:z-auto lg:h-full lg:flex-shrink-0
                ${isOpen ? 'translate-x-0' : 'translate-x-full'}
            `}
        >
            <div className="flex items-center justify-between px-4 pt-4 pb-2 lg:hidden">
                <span className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{t('sidebar.menu')}</span>
                <button
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-gray-500 hover:bg-white/60 dark:hover:bg-gray-700 transition-colors"
                >
                    <X size={18} />
                </button>
            </div>

            <nav className="flex-1 pt-2 lg:pt-4 px-3 space-y-1">
                {menuItems.map((item, index) => {
                    const basePath = item.path.split('/').slice(0, 2).join('/');
                    return (
                        <Link
                            key={index}
                            to={item.path}
                            onClick={onClose}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${location.pathname.startsWith(basePath)
                                ? 'bg-white dark:bg-gray-700 text-[#5D8E74] dark:text-green-400 shadow-sm font-bold border border-gray-100 dark:border-gray-600'
                                : 'text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50'
                                }`}
                        >
                            <item.icon size={18} />
                            <span className="text-xs">{t(item.textKey)}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-3 border-t border-gray-200 dark:border-gray-700 space-y-1 mt-auto">
                <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex items-center gap-2 w-full px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all text-xs font-bold disabled:opacity-50"
                >
                    {isLoggingOut ? (
                        <Loader2 size={18} className="animate-spin" />
                    ) : (
                        <LogOut size={18} />
                    )}
                    <span>{isLoggingOut ? t('sidebar.logging_out') : t('sidebar.logout')}</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;