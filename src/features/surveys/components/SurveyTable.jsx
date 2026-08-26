import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Loader2, X, Eye, Plus, Trash2, Edit3 } from 'lucide-react';

const SurveyTable = ({ surveys = [] }) => {
    const { t, i18n } = useTranslation();

    const [selectedSurvey, setSelectedSurvey] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [editQuestionTarget, setEditQuestionTarget] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editForm, setEditForm] = useState({ text: "", questionType: "Multiple_Choice", choices: [] });
    const [isEditing, setIsEditing] = useState(false);
    const [editError, setEditError] = useState("");

    const handleViewSurvey = async (survey) => {
        setSelectedSurvey(survey);
        setIsModalOpen(true);
        setIsLoadingQuestions(true);
        setQuestions([]);

        const token = localStorage.getItem('adminToken');

        try {
            const response = await axios.get(`https://anesthesia-gate.com/api/show/questions/surveys/${survey.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                }
            });

            if (response.data?.status === "success" && Array.isArray(response.data.data?.question)) {
                const mapped = response.data.data.question.map((q) => ({
                    id: q.id,
                    question: q.text,
                    type: q.question_type === 'multiple_choice' ? 'multiple_choice' : 'text',
                    choices: q.question_choices || [],
                }));
                setQuestions(mapped);
            }
        } catch (error) {
            console.error("خطأ في جلب أسئلة الاستطلاع:", error);
        } finally {
            setIsLoadingQuestions(false);
        }
    };

    const openEditModal = (question) => {
        setEditQuestionTarget(question);
        setEditForm({
            text: question.question,
            questionType: question.type === 'multiple_choice' ? 'Multiple_Choice' : 'Text',
            choices: question.choices.length > 0
                ? question.choices.map(c => ({ choise_title: c.choise_title || "" }))
                : [],
        });
        setEditError("");
        setIsEditModalOpen(true);
    };

    const addChoice = () => {
        setEditForm(prev => ({
            ...prev,
            choices: [...prev.choices, { choise_title: "" }]
        }));
    };

    const removeChoice = (index) => {
        if (editForm.choices.length <= 2) return;
        setEditForm(prev => ({
            ...prev,
            choices: prev.choices.filter((_, i) => i !== index)
        }));
    };

    const updateChoiceTitle = (index, value) => {
        setEditForm(prev => {
            const updated = [...prev.choices];
            updated[index] = { choise_title: value };
            return { ...prev, choices: updated };
        });
    };

    const handleUpdateQuestion = async () => {
        if (!editForm.text.trim()) {
            setEditError(t('surveys.edit_validation_text'));
            return;
        }
        if (editForm.questionType === "Multiple_Choice") {
            const validChoices = editForm.choices.filter(c => c.choise_title.trim());
            if (validChoices.length < 2) {
                setEditError(t('surveys.edit_validation_choices'));
                return;
            }
        }

        setEditError("");
        setIsEditing(true);
        const token = localStorage.getItem('adminToken');

        const body = {
            text: editForm.text,
            question_type: editForm.questionType === "Multiple_Choice" ? "multiple_choice" : "text",
        };
        if (editForm.questionType === "Multiple_Choice") {
            body.choices = editForm.choices.filter(c => c.choise_title.trim()).map(c => ({
                choise_title: c.choise_title.trim()
            }));
        }

        try {
            const response = await axios.put(
                `https://anesthesia-gate.com/api/surveys/${selectedSurvey.id}/questions/${editQuestionTarget.id}`,
                body,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.status === "success" || response.data.status === true) {
                setIsEditModalOpen(false);
                handleViewSurvey(selectedSurvey);
            }
        } catch (err) {
            console.error("خطأ في تحديث السؤال:", err);
            setEditError(t('surveys.edit_error'));
        } finally {
            setIsEditing(false);
        }
    };

    return (
        <div className="space-y-4" dir={i18n.dir()}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden mt-4">
                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                <table className="w-full text-right border-collapse">
                    <thead className="bg-gray-50/50 dark:bg-gray-700/50 sticky top-0 z-10 shadow-sm">
                        <tr className="border-b border-gray-100 dark:border-gray-700">
                            <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs">{t('surveys.title')}</th>
                            <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs">{t('surveys.send_date')}</th>
                            <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs">{t('surveys.audience')}</th>
                            <th className="p-3 text-gray-400 dark:text-gray-500 font-medium text-xs text-center">{t('surveys.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {surveys.map((s) => (
                            <tr key={s.id} className="border-b border-gray-50 dark:border-gray-700/50 last:border-0 hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors">
                                <td className="p-3 text-[#3D4B63] dark:text-gray-100 text-xs font-bold">{s.title}</td>
                                <td className="p-3 text-gray-500 dark:text-gray-400 text-xs">{s.date}</td>
                                <td className="p-3">
                                    <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-400 rounded-md text-[10px]">{s.audience}</span>
                                </td>
                                <td className="p-3 text-center">
                                    <button 
                                        onClick={() => handleViewSurvey(s)}
                                        className="inline-flex items-center gap-1 bg-[#3A7057] dark:bg-green-600 text-white px-2.5 py-1 rounded-md text-[10px] font-bold hover:opacity-90 transition-all shadow-sm"
                                    >
                                        <Eye size={12} />
                                        {t('surveys.view_questions')}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            </div>

            {isModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 max-w-lg w-full overflow-hidden flex flex-col max-h-[85vh]">
                    
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-[#5D8E74] dark:text-green-400">{t('surveys.modal_details')}</span>
                            <h3 className="text-xs font-bold text-[#3D4B63] dark:text-gray-100">{selectedSurvey?.title}</h3>
                        </div>
                        <button 
                            onClick={() => setIsModalOpen(false)}
                            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    <div className="p-4 overflow-y-auto space-y-3 bg-gray-50/30 dark:bg-gray-800 flex-1">
                        {isLoadingQuestions ? (
                            <div className="flex flex-col justify-center items-center gap-2 py-12 text-gray-400 dark:text-gray-500 text-xs">
                                <Loader2 className="animate-spin text-[#3A7057] dark:text-green-400" size={24} />
                                <span>{t('surveys.loading_questions')}</span>
                            </div>
                        ) : questions.length === 0 ? (
                            <div className="text-center py-12 text-gray-400 dark:text-gray-500 text-xs font-medium">
                                {t('surveys.no_questions')}
                            </div>
                        ) : (
                            questions.map((q, index) => (
                                <div key={q.id || index} className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col gap-1.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-start gap-2 flex-1">
                                            <span className="bg-[#E9F3ED] dark:bg-green-900/30 text-[#3A7057] dark:text-green-400 font-mono text-[10px] px-1.5 py-0.5 rounded-md font-bold mt-0.5">
                                                {index + 1}
                                            </span>
                                            <p className="text-xs font-bold text-[#3D4B63] dark:text-gray-100 leading-relaxed">
                                                {q.question || q.title || t('surveys.question_unavailable')}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => openEditModal(q)}
                                            className="flex-shrink-0 p-1 text-gray-400 dark:text-gray-500 hover:text-[#5D8E74] dark:hover:text-green-400 hover:bg-emerald-50 dark:hover:bg-green-900/30 rounded-md transition-colors"
                                            title={t('surveys.edit_badge')}
                                        >
                                            <Edit3 size={14} />
                                        </button>
                                    </div>
                                    {q.type && (
                                        <span className="text-[9px] text-gray-400 dark:text-gray-500 marginRight-6">
                                            {t('surveys.question_type')} {q.type === 'multiple_choice' ? t('surveys.multiple_choice') : t('surveys.text_type')}
                                        </span>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    <div className="p-3 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                        <button 
                            onClick={() => setIsModalOpen(false)}
                            className="border border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 px-4 py-1.5 rounded-md text-[10px] font-bold hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                        >
                            {t('surveys.close_modal')}
                        </button>
                    </div>

                </div>
            </div>
            )}

            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 max-w-lg w-full overflow-hidden flex flex-col max-h-[85vh]">

                        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-[#5D8E74] dark:text-green-400">{t('surveys.edit_title')}</span>
                                <h3 className="text-xs font-bold text-[#3D4B63] dark:text-gray-100">{selectedSurvey?.title}</h3>
                            </div>
                            <button 
                                onClick={() => setIsEditModalOpen(false)}
                                disabled={isEditing}
                                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {editError && (
                            <div className="mx-4 mt-3 p-2.5 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-[11px] font-medium flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-red-500 dark:bg-red-400 rounded-full flex-shrink-0" />
                                {editError}
                            </div>
                        )}

                        <div className="p-4 space-y-4 overflow-y-auto flex-1">
                            <div className="bg-[#f8faf9] dark:bg-gray-700/30 border border-gray-150 dark:border-gray-600 rounded-lg p-3 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="bg-[#5D8E74] dark:bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                                        {t('surveys.edit_badge')}
                                    </span>
                                </div>

                                <input
                                    type="text"
                                    value={editForm.text}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, text: e.target.value }))}
                                    disabled={isEditing}
                                    placeholder={t('surveys.question_placeholder')}
                                    className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-600 outline-none transition-all text-xs dark:text-gray-100"
                                />

                                <div className="flex items-center gap-2">
                                    <label className="text-[10px] font-bold text-[#3D4B63] dark:text-gray-100">{t('surveys.question_type')}</label>
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => setEditForm(prev => ({
                                                ...prev,
                                                questionType: "Multiple_Choice",
                                                choices: prev.choices.length === 0 ? [{ choise_title: "" }, { choise_title: "" }] : prev.choices
                                            }))}
                                            disabled={isEditing}
                                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                                                editForm.questionType === "Multiple_Choice"
                                                    ? 'bg-[#5D8E74] dark:bg-green-600 text-white shadow-sm'
                                                    : 'bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-500'
                                            }`}
                                        >
                                            {t('surveys.multiple_choice')}
                                        </button>
                                        <button
                                            onClick={() => setEditForm(prev => ({ ...prev, questionType: "Text", choices: [] }))}
                                            disabled={isEditing}
                                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                                                editForm.questionType === "Text"
                                                    ? 'bg-[#5D8E74] dark:bg-green-600 text-white shadow-sm'
                                                    : 'bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-500'
                                            }`}
                                        >
                                            {t('surveys.text_type')}
                                        </button>
                                    </div>
                                </div>

                                {editForm.questionType === "Multiple_Choice" && (
                                    <div className="space-y-2 pr-2">
                                        <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500">{t('surveys.choices')}</label>
                                        {editForm.choices.map((choice, cIndex) => (
                                            <div key={cIndex} className="flex gap-2 items-center">
                                                <div className="flex-1 flex items-center bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-md px-2 py-0.5">
                                                    <span className="text-[10px] text-[#5D8E74] dark:text-green-400 font-bold ml-2">{cIndex + 1}</span>
                                                    <input
                                                        type="text"
                                                        value={choice.choise_title}
                                                        onChange={(e) => updateChoiceTitle(cIndex, e.target.value)}
                                                        disabled={isEditing}
                                                        placeholder={t('surveys.choice_placeholder', { number: cIndex + 1 })}
                                                        className="w-full bg-transparent p-1.5 text-xs outline-none dark:text-gray-100"
                                                    />
                                                </div>
                                                {editForm.choices.length > 2 && !isEditing && (
                                                    <button
                                                        onClick={() => removeChoice(cIndex)}
                                                        className="p-1 text-red-400 dark:text-red-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                        {!isEditing && (
                                            <button
                                                onClick={addChoice}
                                                className="flex items-center gap-1 text-[#5D8E74] dark:text-green-400 text-[10px] font-bold hover:bg-emerald-50 dark:hover:bg-green-900/30 px-2 py-1 rounded-md transition-all"
                                            >
                                                <Plus size={12} />
                                                {t('surveys.add_choice')}
                                            </button>
                                        )}
                                    </div>
                                )}

                                {editForm.questionType === "Text" && (
                                    <div className="bg-blue-50/50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 rounded-md p-2 text-[10px] text-blue-500 dark:text-blue-400 font-medium">
                                        {t('surveys.text_info')}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-3 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700 flex gap-2">
                            <button
                                onClick={handleUpdateQuestion}
                                disabled={isEditing}
                                className="flex-1 py-1.5 bg-[#5D8E74] dark:bg-green-600 text-white rounded-lg text-xs font-bold hover:bg-[#4a735d] dark:hover:bg-green-700 transition-all shadow-sm flex justify-center items-center gap-2 disabled:opacity-50"
                            >
                                {isEditing ? (
                                    <>
                                        <Loader2 size={14} className="animate-spin" />
                                        {t('surveys.saving')}
                                    </>
                                ) : (
                                    t('surveys.save_changes')
                                )}
                            </button>
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                disabled={isEditing}
                                className="px-4 py-1.5 text-gray-500 dark:text-gray-400 font-medium hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-md transition-all text-xs disabled:opacity-50"
                            >
                                {t('common.cancel')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default SurveyTable;
