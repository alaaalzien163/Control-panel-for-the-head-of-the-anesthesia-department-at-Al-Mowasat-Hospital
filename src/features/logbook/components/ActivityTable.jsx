import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../../services/api';
import { formatTimestamp } from '../../../utils/date';
import { ClipboardList, Filter } from 'lucide-react';
import Table from '../../../components/ui/Table';
const ActivityTable = () => {
    const { t, i18n } = useTranslation();
    const [activities, setActivities] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterEvent, setFilterEvent] = useState('all');
    const fetchAuditLogs = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.get('/show/auditlog');
            if (Array.isArray(response.data.data?.logs)) {
                const logs = response.data.data.logs;
                const sorted = [...logs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                setActivities(sorted);
            }
        } catch (error) {
            console.error("Error fetching audit logs:", error);
            setError(t('logbook.server_error'));
        } finally {
            setIsLoading(false);
        }
    }, [t]);
    useEffect(() => {
        fetchAuditLogs();
    }, [fetchAuditLogs]);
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
            <Table
                columns={[
                    { header: t('logbook.table_user_id') },
                    { header: t('logbook.table_event') },
                    { header: t('logbook.table_description') },
                    { header: t('logbook.table_timestamp') },
                ]}
                rows={filteredActivities}
                rowKey={(item) => item.log_id ?? item.id}
                loading={isLoading}
                loadingMessage={t('logbook.loading_logs')}
                error={error}
                onRetry={fetchAuditLogs}
                retryLabel={t('common.retry')}
                emptyMessage={t('logbook.no_logs')}
                emptyIcon={ClipboardList}
                emptySize="md"
                headerTint="light"
                maxHeight="350px"
                scrollX
                containerClassName="custom-scrollbar"
                tableClassName="min-w-[500px]"
                renderCells={(item) => (
                    <>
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
                            {formatTimestamp(item.created_at)}
                        </td>
                    </>
                )}
            />
        </div>
    );
};
export default ActivityTable;
