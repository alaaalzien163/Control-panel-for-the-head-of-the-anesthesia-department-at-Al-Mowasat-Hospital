import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const BackButton = ({ to, className = '' }) => {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => (to ? navigate(to) : navigate(-1))}
            className={`inline-flex items-center gap-1.5 text-gray-400 dark:text-gray-500 hover:text-[#3A7057] dark:hover:text-green-400 text-xs font-bold transition-colors ${className}`}
            title="Back"
        >
            <ArrowLeft size={18} />
        </button>
    );
};

export default BackButton;