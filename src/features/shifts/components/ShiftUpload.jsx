import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { FileUp, UploadCloud, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const ShiftUpload = () => {
    const { t, i18n } = useTranslation();
    const [isUploading, setIsUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: null, text: '' });
    const fileInputRef = useRef(null);

    // دالة تفعيل اختيار الملف عند الضغط على الزر المخصص
    const handleButtonClick = () => {
        fileInputRef.current.click();
    };

    // معالجة الملف المختار من متصفح الملفات
    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            uploadExcelFile(selectedFile);
        }
    };

    // === تأثيرات وميزات السحب والإفلات (Drag & Drop) ===
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            uploadExcelFile(droppedFile);
        }
    };

    // === دالة الإرسال البرمجي إلى الـ API ===
    const uploadExcelFile = async (file) => {
        // التحقق من نوع الملف لضمان أنه Excel فقط
        const allowedExtensions = /(\.xlsx|\.xls)$/i;
        if (!allowedExtensions.exec(file.name)) {
            setStatusMessage({ type: 'error', text: t('shifts.validation_excel') });
            return;
        }

        setIsUploading(true);
        setStatusMessage({ type: null, text: '' });

        const token = localStorage.getItem('adminToken');
        const formData = new FormData();
        
        // ملاحظة: قمنا بتسمية الحقل 'file'، إذا كان السيرفر يتوقع اسماً آخر مثل 'excel' يمكنك تعديله هنا
        formData.append('file', file); 

        try {
            const response = await axios.post(
                'https://anesthesia-gate.com/api/upload/file/shifts/excel',
                formData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json',
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            if (response.status === 200 || response.data.status === "success") {
                setStatusMessage({ type: 'success', text: t('shifts.upload_success', { name: file.name }) });
            } else {
                setStatusMessage({ type: 'error', text: t('shifts.upload_failed') });
            }
        } catch (error) {
            console.error("Error uploading shifts excel:", error);
            const errorMsg = error.response?.data?.message || t('shifts.upload_error');
            setStatusMessage({ type: 'error', text: errorMsg });
        } finally {
            setIsUploading(false);
            // تصفير قيمة الـ Input ليتيح رفع نفس الملف مجدداً إذا رغب المستخدم بعد التعديل
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`bg-white dark:bg-gray-800 border-2 border-dashed rounded-xl p-4 flex flex-col items-center text-center space-y-2 transition-all duration-100 ${
                isDragging ? 'border-emerald-500 bg-emerald-50/50 dark:bg-green-900/30 scale-[1.01]' : 'border-emerald-100 dark:border-gray-600'
            }`} 
            dir={i18n.dir()}
        >
            {/* حقل الإدخال المخفي للملفات */}
            <input 
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx, .xls"
                className="hidden"
            />

            {/* أيقونة الحالة الديناميكية */}
            <div className={`p-4 rounded-2xl transition-colors ${
                isUploading ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' :
                statusMessage.type === 'success' ? 'bg-emerald-50 dark:bg-green-900/30 text-emerald-600 dark:text-emerald-400' :
                statusMessage.type === 'error' ? 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400' : 'bg-emerald-50 dark:bg-green-900/30 text-[#3A7057] dark:text-green-400'
            }`}>
                {isUploading ? (
                    <Loader2 size={24} className="animate-spin" />
                ) : statusMessage.type === 'success' ? (
                    <CheckCircle size={24} />
                ) : statusMessage.type === 'error' ? (
                    <AlertCircle size={24} />
                ) : (
                    <UploadCloud size={24} />
                )}
            </div>

            {/* النصوص التوضيحية */}
            <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-[#3D4B63] dark:text-gray-100">{t('shifts.import_title')}</h3>
                <p className="text-gray-400 dark:text-gray-500 text-[11px] max-w-md mx-auto leading-relaxed">
            {t('shifts.import_subtitle')}
                </p>
            </div>

            {/* الأزرار والتحكم */}
            <div className="flex flex-col items-center gap-2 pt-2">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                    <button 
                        onClick={handleButtonClick}
                        disabled={isUploading}
                        className={`text-white px-8 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm ${
                            isUploading ? 'bg-gray-400 dark:bg-gray-500 cursor-not-allowed' : 'bg-[#3A7057] dark:bg-green-600 hover:opacity-95'
                        }`}
                    >
                        {isUploading ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                {t('shifts.uploading')}
                            </>
                        ) : (
                            <>
                                <FileUp size={14} />
                                {t('shifts.choose_file')}
                            </>
                        )}
                    </button>
                </div>

                {/* رسائل التغذية الراجعة للمستخدم */}
                {statusMessage.text && (
                    <p className={`text-[11px] font-bold mt-3 px-4 py-1.5 rounded-lg border ${
                        statusMessage.type === 'success' 
                            ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-green-900/30 border-emerald-100 dark:border-green-700' 
                            : 'text-red-600 dark:text-red-400 bg-red-50/50 dark:bg-red-900/30 border-red-100 dark:border-red-800'
                    }`}>
                        {statusMessage.text}
                    </p>
                )}
            </div>
        </div>
    );
};

export default ShiftUpload;
