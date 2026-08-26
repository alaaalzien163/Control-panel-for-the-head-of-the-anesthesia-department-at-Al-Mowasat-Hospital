import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User } from 'lucide-react';

const BASE_URL = 'https://anesthesia-gate.com';

const AuthImage = ({ src, className, fallbackSize = 48, fallbackClassName = 'text-[#5D8E74] dark:text-green-400' }) => {
    const [state, setState] = useState({ src, blobUrl: null, failed: !src });

    useEffect(() => {
        if (!src) return;

        let cancelled = false;
        let objectUrl = null;
        const token = localStorage.getItem('adminToken');
        const proxySrc = src.startsWith(BASE_URL) ? src.slice(BASE_URL.length) : src;

        axios
            .get(proxySrc, {
                responseType: 'blob',
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
            .then((res) => {
                if (cancelled) return;
                objectUrl = URL.createObjectURL(res.data);
                setState({ src, blobUrl: objectUrl, failed: false });
            })
            .catch(() => {
                if (!cancelled) setState({ src, blobUrl: null, failed: true });
            });

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [src]);

    if (state.failed || !src) {
        return <User size={fallbackSize} className={fallbackClassName} />;
    }

    if (!state.blobUrl || state.src !== src) {
        return <div className={`${className} bg-[#E9F3ED] dark:bg-gray-700 animate-pulse`} />;
    }

    return <img src={state.blobUrl} className={className} alt="Profile" />;
};

export default AuthImage;
