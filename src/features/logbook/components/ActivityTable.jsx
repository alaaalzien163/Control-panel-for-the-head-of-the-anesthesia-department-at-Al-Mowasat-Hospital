import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { ChevronLeft, Loader2, ClipboardList, Filter } from 'lucide-react';
const ActivityTable = () => {
    const { t, i18n } = useTranslation();
    const [activities, setActivities] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterEvent, setFilterEvent] = useState('all');
    useEffect(() => {
        const fetchAuditLogs = async () => {
            const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
            try {
                const response = await axios.get('https://anesthesia-gate.com/api/show/auditlog', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });
                if (Array.isArray(response.data.data?.logs)) {
                    const logs = response.data.data.logs;
                    const sorted = [...logs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                    setActivities(sorted);
                }
            } catch (error) {
                console.error("Error fetching audit logs:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAuditLogs();
    }, []);
    // قائمة الأحداث الفريدة المستخرجة من السجلات
    const eventTypes = [...new Set(
        activities
            .map((item) => (item.action_type ? item.action_type.trim() : ''))
            .filter(Boolean)
    )].sort();
    // تطبيق الفلتر على الأحداث
    const filteredActivities = filterEvent === 'all'
        ? activities
        : activities.filter((item) => (item.action_type ? item.action_type.trim() : '') === filterEvent);
    const formatDateTime = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        const formattedDate = date.toLocaleDateString('fr-CA'); 
        const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });  
        return `${formattedDate} | ${formattedTime}`;
    };
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden" dir={i18n.dir()}>
            <div className="flex items-center justify-between gap-2 p-3 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-1.5 text-gray-400 dark:text-gray-500 text-xs font-medium">
                    <Filter size={14} className="text-[#5D8E74] dark:text-green-400" />
                    <span>{t('logbook.filter_by_event')}</span>
                </div>
                <select
                    value={filterEvent}
                    onChange={(e) => setFilterEvent(e.target.value)}
                    className="text-xs font-medium bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-[#3D4B63] dark:text-gray-100 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-600 dark:focus:ring-green-500 transition-all"
                >
                    <option value="all">{t('logbook.all_events')}</option>
                    {eventTypes.map((type) => (
                        <option key={type} value={type}>{type}</option>
                    ))}
                </select>
            </div>
            <div className="max-h-[350px] overflow-y-auto overflow-x-auto custom-scrollbar">
                <table className="w-full text-right border-collapse min-w-[500px]">
                    <thead className="sticky top-0 bg-[#F8FAF9] dark:bg-gray-700 z-10 shadow-sm">
                        <tr className="border-b border-gray-100 dark:border-gray-700">
                            <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs bg-[#F8FAF9] dark:bg-gray-700">{t('logbook.table_user_id')}</th>
                            <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs bg-[#F8FAF9] dark:bg-gray-700">{t('logbook.table_event')}</th>
                            <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs bg-[#F8FAF9] dark:bg-gray-700">{t('logbook.table_description')}</th>
                            <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs bg-[#F8FAF9] dark:bg-gray-700">{t('logbook.table_timestamp')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan="4" className="p-8 text-center">
                                    <div className="flex justify-center items-center gap-2 text-gray-400 dark:text-gray-500 text-xs">
                                        <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={16} />
                                        {t('logbook.loading_logs')}
                                    </div>
                                </td>
                            </tr>
                        ) : filteredActivities.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="p-8 text-center text-gray-400 dark:text-gray-500 text-xs">
                                    <div className="flex flex-col items-center gap-1">
                                        <ClipboardList size={20} className="text-gray-300 dark:text-gray-500" />
                                        <span>{t('logbook.no_logs')}</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredActivities.map((item) => (
                                <tr key={item.log_id ?? item.id} className="border-b border-gray-50 dark:border-gray-700/50 last:border-0 hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                    <td className="p-3 text-[#3D4B63] dark:text-gray-100 font-mono text-xs">
                                        {item.Full_name || `User #${item.user_id || ''}`}
                                    </td>
                                    <td className="p-3 text-xs">
                                        <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded text-[10px] font-bold inline-block">
                                            {item.action_type ? item.action_type.trim() : t('students.unspecified')}
                                        </span>
                                    </td>
                                    <td className="p-3 text-[#3D4B63] dark:text-gray-100 text-xs max-w-[200px] truncate" title={item.description}>
                                        {item.description}
                                    </td>
                                    <td className="p-3 text-gray-400 dark:text-gray-500 text-[11px] font-mono">
                                        {formatDateTime(item.created_at)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
export default ActivityTable;
