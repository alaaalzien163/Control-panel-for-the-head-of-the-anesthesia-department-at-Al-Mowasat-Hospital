import React, { useState } from 'react';
import QRCode from 'qrcode';
import axios from 'axios';
import { QrCode, Loader2, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const BASE_URL = 'https://anesthesia-gate.com';

const ShiftQRGenerator = ({ shiftId }) => {
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);
    const [qrImage, setQrImage] = useState(null);

    const generateAndUploadQR = async () => {
        setLoading(true);
        try {
            const timestamp = new Date().getTime();
            const qrValue = `${BASE_URL}/attendance?shift_id=${shiftId}&time=${timestamp}`;

            const dataUrl = await QRCode.toDataURL(qrValue, { width: 300, margin: 2 });
            setQrImage(dataUrl);

            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const file = new File([blob], `qr_shift_${shiftId}_${timestamp}.png`, { type: "image/png" });

            const formData = new FormData();
            formData.append('qr_file', file);
            formData.append('shift_id', shiftId);

            const token = localStorage.getItem('adminToken');

            await axios.post(`${BASE_URL}/api/shifts/upload-qr`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            alert(t('shifts.qr_success'));
        } catch (err) {
            console.error("QR Error:", err);
            alert(t('shifts.qr_failed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center gap-4 p-4 border rounded-2xl bg-gray-50 dark:bg-gray-800 dark:border-gray-700">
            <button
                onClick={generateAndUploadQR}
                disabled={loading}
                className="flex items-center gap-2 bg-[#5D8E74] dark:bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-[#4a725d] dark:hover:bg-green-700 transition-all disabled:opacity-50"
            >
                {loading ? <Loader2 className="animate-spin" size={20} /> : <QrCode size={20} />}
                {t('shifts.qr_title')}
            </button>

            {qrImage && (
                <div className="mt-4 p-2 bg-white dark:bg-gray-700 rounded-lg shadow-sm">
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mb-2 text-center">{t('shifts.qr_preview')}</p>
                    <img src={qrImage} alt="Generated QR" className="w-32 h-32" />
                </div>
            )}
        </div>
    );
};

export default ShiftQRGenerator;