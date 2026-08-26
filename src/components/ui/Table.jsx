import React from 'react';
import { Loader2 } from 'lucide-react';
import EmptyState from './EmptyState';

/**
 * جدول موحّد يتولى: حاوية التمرير، رأس الجدول الثابت، وحالات التحميل/الخطأ/الفراغ.
 * الخلايا تبقى من مسؤولية المستدعي عبر renderCells حتى لا يفقد التحكم بالتنسيق.
 *
 * columns: [{ header, align?: 'right'|'center'|'left', width?: string, className?: string }]
 */
const HEADER_TINTS = {
    light: 'bg-[#F8FAF9] dark:bg-gray-700/30',
    gray: 'bg-gray-50 dark:bg-gray-700/50',
    none: '',
};

const HEADER_STYLES = {
    muted: 'text-gray-400 dark:text-gray-500 font-medium text-xs',
    strong: 'text-[#3D4B63] dark:text-gray-100 font-bold',
};

const ALIGN = {
    right: 'text-right',
    center: 'text-center',
    left: 'text-left',
};

const Table = ({
    columns = [],
    rows = [],
    rowKey,
    renderCells,
    loading = false,
    loadingMessage,
    error = null,
    onRetry,
    retryLabel,
    emptyMessage,
    emptyIcon,
    emptySize = 'md',
    headerTint = 'light',
    headerStyle = 'muted',
    cellPadding = 'p-3',
    stickyHeader = true,
    maxHeight,
    minHeight,
    scrollX = false,
    tableClassName = '',
    containerClassName = '',
}) => {
    const colCount = columns.length || 1;

    const scrollStyle = {};
    if (maxHeight) scrollStyle.maxHeight = maxHeight;
    if (minHeight) scrollStyle.minHeight = minHeight;

    const containerClasses = [
        maxHeight ? 'overflow-y-auto' : '',
        scrollX ? 'overflow-x-auto' : '',
        containerClassName,
    ]
        .filter(Boolean)
        .join(' ');

    const stateRow = (content) => (
        <tr>
            <td colSpan={colCount}>{content}</td>
        </tr>
    );

    let body;
    if (loading) {
        body = stateRow(
            <div className="flex justify-center items-center gap-2 p-8 text-gray-400 dark:text-gray-500 text-xs">
                <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={18} />
                {loadingMessage}
            </div>
        );
    } else if (error) {
        body = stateRow(
            <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
                <p className="text-red-500 dark:text-red-400 text-xs font-bold">{error}</p>
                {onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="text-[#3A7057] dark:text-green-400 text-xs font-bold hover:underline"
                    >
                        {retryLabel}
                    </button>
                )}
            </div>
        );
    } else if (!rows.length) {
        body = stateRow(<EmptyState icon={emptyIcon} message={emptyMessage} size={emptySize} />);
    } else {
        body = rows.map((row, index) => (
            <tr
                key={rowKey ? rowKey(row, index) : (row.id ?? index)}
                className="hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors"
            >
                {renderCells(row, index)}
            </tr>
        ));
    }

    return (
        <div className={containerClasses} style={scrollStyle}>
            <table className={`w-full text-right border-collapse ${tableClassName}`}>
                <thead
                    className={`${HEADER_TINTS[headerTint] ?? ''} ${stickyHeader ? 'sticky top-0 z-10 shadow-sm' : ''}`}
                >
                    <tr className="border-b border-gray-100 dark:border-gray-700">
                        {columns.map((col, i) => (
                            <th
                                key={col.key ?? i}
                                className={`${cellPadding} ${ALIGN[col.align] ?? ALIGN.right} ${HEADER_STYLES[headerStyle]} ${col.width ?? ''} ${col.className ?? ''}`}
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">{body}</tbody>
            </table>
        </div>
    );
};

export default Table;
