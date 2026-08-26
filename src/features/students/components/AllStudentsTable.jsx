import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Loader2, GraduationCap, User, Mail, Eye, Search } from 'lucide-react';
import BackButton from '../../../components/ui/BackButton';

const AllStudentsTable = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchAllStudents = async () => {
            const token = localStorage.getItem('adminToken');
            try {
                const response = await axios.get('https://anesthesia-gate.com/api/show/all/student', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });
                if (Array.isArray(response.data.data)) {
                    setStudents(response.data.data);
                }
            } catch (error) {
                console.error("Error fetching all students:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAllStudents();
    }, []);

    // فلترة الطلاب محلياً عند الكتابة في خانة البحث
    const filteredStudents = students.filter(student => {
        const name = (student.user?.Full_name || '').toLowerCase();
        const query = searchTerm.toLowerCase();
        return name.includes(query);
    });

    return (
        <>
            <BackButton to="/students/overview" className="mb-3" />
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden" dir={i18n.dir()}>
            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
                <GraduationCap size={18} className="text-[#3A7057] dark:text-green-400" />
                <h2 className="text-sm font-bold text-[#3D4B63] dark:text-gray-100 flex-1">{t('students.all_students_title')}</h2>
                <div className="relative">
                    <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-500" />
                    <input
                        type="text"
                        placeholder={t('students.search_name_placeholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pr-9 pl-4 py-2 bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600 rounded-lg text-xs outline-none focus:ring-1 focus:ring-emerald-200 dark:focus:ring-green-600 w-52 dark:text-gray-100"
                    />
                </div>
            </div>
            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
            <table className="w-full text-right border-collapse">
                <thead className="bg-[#F8FAF9] dark:bg-gray-700/30 sticky top-0 z-10 shadow-sm">
                    <tr>
                        <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs">{t('students.student_name')}</th>
                        <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs text-center">{t('students.student_id')}</th>
                        <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs text-center">{t('students.start_date')}</th>
                        <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs text-center">{t('students.email')}</th>
                        <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs text-center">{t('students.user_id')}</th>
                        <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs text-center">{t('students.actions')}</th>
                    </tr>
                </thead>
                <tbody>
                    {isLoading ? (
                        <tr>
                            <td colSpan="6" className="p-8 text-center">
                                <div className="flex justify-center items-center gap-2 text-gray-400 dark:text-gray-500 text-xs">
                                    <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={18} />
                                    {t('students.loading_students')}
                                </div>
                            </td>
                        </tr>
                    ) : filteredStudents.length === 0 ? (
                        <tr>
                            <td colSpan="6" className="p-8 text-center text-gray-400 dark:text-gray-500 text-xs font-medium">
                                {searchTerm ? t('students.no_search_results') : t('students.no_students')}
                            </td>
                        </tr>
                    ) : (
                        filteredStudents.map((student) => (
                            <tr key={student.id} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                <td className="p-3">
                                    <div className="flex items-center gap-2">
                                        {student.photo ? (
                                            <img src={student.photo} className="w-8 h-8 rounded-full object-cover" alt="" />
                                        ) : (
                                            <div className="w-8 h-8 rounded-full bg-[#E9F3ED] dark:bg-green-900/30 flex items-center justify-center">
                                                <User size={14} className="text-[#5D8E74] dark:text-green-400" />
                                            </div>
                                        )}
                                        <span className="text-[#3D4B63] dark:text-gray-100 font-bold text-xs">
                                            {student.user?.Full_name || t('students.unspecified')}
                                        </span>
                                    </div>
                                </td>
                                <td className="p-3 text-center text-[#3D4B63] dark:text-gray-100 font-bold text-xs font-mono">
                                    {student.studentNumber || "—"}
                                </td>
                                <td className="p-3 text-center text-gray-500 dark:text-gray-400 text-xs font-mono">
                                    {student.startStudyDate || t('students.unspecified')}
                                </td>
                                <td className="p-3 text-center">
                                    <div className="flex items-center justify-center gap-1 text-gray-500 dark:text-gray-400 text-xs">
                                        <Mail size={12} />
                                        {student.user?.email || "—"}
                                    </div>
                                </td>
                                <td className="p-3 text-center">
                                    <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-md text-[10px] font-bold font-mono">
                                        User #{student.user_id}
                                    </span>
                                </td>
                                <td className="p-3 text-center">
                                    <button
                                        onClick={() => navigate(`/students/${student.id}/progress`)}
                                        className="inline-flex items-center gap-1 bg-[#3A7057] dark:bg-green-600 text-white px-3 py-1 rounded-md text-[10px] font-bold hover:opacity-90 transition-all shadow-sm"
                                    >
                                        <Eye size={12} />
                                        {t('students.view_progress')}
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
        </div>
        </>
    );
};

export default AllStudentsTable;
