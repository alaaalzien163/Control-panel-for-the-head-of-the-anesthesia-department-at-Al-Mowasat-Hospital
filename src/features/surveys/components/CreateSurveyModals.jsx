import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Plus, Trash2, X, Loader2, ChevronLeft, CheckCircle2, ListChecks, FileText } from 'lucide-react';
import Button from '../../../components/ui/Button';

const SurveyBuilderModal = ({ isOpen, onClose, onSurveyCreated }) => {
    const { t, i18n } = useTranslation();
    // ========== Step control ==========
    const [step, setStep] = useState(1); // 1 = survey info, 2 = add questions, 3 = success

    const [title, setTitle] = useState("");
    const [surveyType, setSurveyType] = useState("medical_state");
    const [description, setDescription] = useState("");
    const [isSubmittingSurvey, setIsSubmittingSurvey] = useState(false);
    const [createdSurveyId, setCreatedSurveyId] = useState(null);

    // ========== Step 2 state: Questions ==========
    const [questions, setQuestions] = useState([
        { text: "", questionType: "Multiple_Choice", choices: [{ choise_title: "" }, { choise_title: "" }] }
    ]);
    const [isSubmittingQuestions, setIsSubmittingQuestions] = useState(false);

    // ========== Error state ==========
    const [error, setError] = useState("");

    if (!isOpen) return null;

    // ========== Reset all state ==========
    const resetAll = () => {
        setStep(1);
        setTitle("");
        setSurveyType("medical_state");
        setDescription("");
        setIsSubmittingSurvey(false);
        setCreatedSurveyId(null);
        setQuestions([
            { text: "", questionType: "Multiple_Choice", choices: [{ choise_title: "" }, { choise_title: "" }] }
        ]);
        setIsSubmittingQuestions(false);
        setError("");
    };

    const handleClose = () => {
        resetAll();
        onClose();
    };

    // ========== Step 1: Create Survey ==========
    const handleCreateSurvey = async () => {
        if (!title.trim()) {
            setError(t('surveys.validation_title'));
            return;
        }
        if (!description.trim()) {
            setError(t('surveys.validation_description'));
            return;
        }

        setError("");
        setIsSubmittingSurvey(true);
        const token = localStorage.getItem('adminToken');

        const formData = new FormData();
        formData.append('title', title);
        formData.append('type', surveyType);
        formData.append('description', description);

        try {
            const response = await axios.post(
                'https://anesthesia-gate.com/api/add/surveys',
                formData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json',
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            if (response.data.status === "success") {
                const newSurvey = response.data.data;
                const surveyId = newSurvey.ID || newSurvey.id;
                setCreatedSurveyId(surveyId);

                // Notify parent about the new survey
                if (onSurveyCreated) {
                    onSurveyCreated(newSurvey);
                }

                setStep(2); // Move to questions step
            }
        } catch (err) {
            console.error("خطأ في إنشاء الاستطلاع:", err);
            setError(err.response?.data?.message || t('surveys.create_error'));
        } finally {
            setIsSubmittingSurvey(false);
        }
    };

    // ========== Step 2: Question helpers ==========
    const addQuestion = () => {
        setQuestions([...questions, {
            text: "",
            questionType: "Multiple_Choice",
            choices: [{ choise_title: "" }, { choise_title: "" }]
        }]);
    };

    const removeQuestion = (index) => {
        if (questions.length <= 1) return;
        setQuestions(questions.filter((_, i) => i !== index));
    };

    const updateQuestionText = (index, value) => {
        const updated = [...questions];
        updated[index].text = value;
        setQuestions(updated);
    };

    const updateQuestionType = (index, type) => {
        const updated = [...questions];
        updated[index].questionType = type;
        if (type === "Text") {
            updated[index].choices = [];
        } else if (updated[index].choices.length === 0) {
            updated[index].choices = [{ choise_title: "" }, { choise_title: "" }];
        }
        setQuestions(updated);
    };

    const addChoice = (qIndex) => {
        const updated = questions.map((q, i) =>
            i === qIndex ? { ...q, choices: [...q.choices, { choise_title: "" }] } : q
        );
        setQuestions(updated);
    };

    const removeChoice = (qIndex, cIndex) => {
        const updated = [...questions];
        if (updated[qIndex].choices.length <= 2) return;
        updated[qIndex].choices = updated[qIndex].choices.filter((_, i) => i !== cIndex);
        setQuestions(updated);
    };

    const updateChoiceTitle = (qIndex, cIndex, value) => {
        const updated = [...questions];
        updated[qIndex].choices[cIndex].choise_title = value;
        setQuestions(updated);
    };

    // ========== Step 2: Submit Questions ==========
    const handleSubmitQuestions = async () => {
        // Validate
        for (let i = 0; i < questions.length; i++) {
            if (!questions[i].text.trim()) {
                setError(t('surveys.validation_question_text', { number: i + 1 }));
                return;
            }
            if (questions[i].questionType === "Multiple_Choice") {
                const validChoices = questions[i].choices.filter(c => c.choise_title.trim());
                if (validChoices.length < 2) {
                    setError(t('surveys.validation_question_choices', { number: i + 1 }));
                    return;
                }
            }
        }

        setError("");
        setIsSubmittingQuestions(true);
        const token = localStorage.getItem('adminToken');

        // Build the request body matching the API format
        const body = {
            questions: questions.map(q => {
                const questionObj = {
                    text: q.text,
                    question_type: q.questionType === "Multiple_Choice" ? "multiple_choice" : "text",
                };
                if (q.questionType === "Multiple_Choice") {
                    questionObj.choices = q.choices.filter(c => c.choise_title.trim()).map(c => ({
                        choise_title: c.choise_title.trim()
                    }));
                }
                return questionObj;
            })
        };

        try {
            const response = await axios.post(
                `https://anesthesia-gate.com/api/add/questions/surveys/${createdSurveyId}`,
                body,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.status === "success" || response.data) {
                setStep(3); // Success screen
            }
        } catch (err) {
            console.error("خطأ في إضافة الأسئلة:", err);
            setError(err.response?.data?.message || t('surveys.add_questions_error'));
        } finally {
            setIsSubmittingQuestions(false);
        }
    };

    // ========== Step indicator ==========
    const StepIndicator = () => (
        <div className="flex items-center justify-center gap-2 py-3 px-4 bg-[#f5f9f7] dark:bg-green-900/20">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${step >= 1 ? 'bg-[#5D8E74] dark:bg-green-600 text-white shadow-sm' : 'bg-gray-200 dark:bg-gray-600 text-gray-400 dark:text-gray-500'}`}>
                <FileText size={12} />
                {t('surveys.step_info')}
            </div>
            <div className={`w-6 h-0.5 rounded-full transition-all ${step >= 2 ? 'bg-[#5D8E74] dark:bg-green-600' : 'bg-gray-200 dark:bg-gray-600'}`} />
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${step >= 2 ? 'bg-[#5D8E74] dark:bg-green-600 text-white shadow-sm' : 'bg-gray-200 dark:bg-gray-600 text-gray-400 dark:text-gray-500'}`}>
                <ListChecks size={12} />
                {t('surveys.step_questions')}
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" dir={i18n.dir()}>
            <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-xl shadow-2xl overflow-hidden border border-emerald-50 dark:border-gray-700 flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="bg-[#E9F3ED] dark:bg-green-900/30 p-3 flex justify-between items-center border-b border-emerald-100 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                        {step === 2 && (
                            <button
                                onClick={() => { setStep(1); setError(""); }}
                                disabled={isSubmittingQuestions}
                                className="text-gray-400 dark:text-gray-500 hover:text-[#3D4B63] dark:hover:text-gray-100 transition-colors disabled:opacity-50"
                                title={t('surveys.back')}
                            >
                                <ChevronLeft size={16} />
                            </button>
                        )}
                        <h3 className="text-[#3D4B63] dark:text-gray-100 text-[13px] font-bold">
                            {step === 1 && t('surveys.create_modal_title')}
                            {step === 2 && t('surveys.add_questions_title', { title })}
                            {step === 3 && t('surveys.success_title')}
                        </h3>
                    </div>
                    <button
                        onClick={handleClose}
                        disabled={isSubmittingSurvey || isSubmittingQuestions}
                        className="text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors disabled:opacity-50"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Step Indicator */}
                {step < 3 && <StepIndicator />}

                {/* Error message */}
                {error && (
                    <div className="mx-4 mt-3 p-2.5 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-[11px] font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-red-500 dark:bg-red-400 rounded-full flex-shrink-0" />
                        {error}
                    </div>
                )}

                {/* ==================== STEP 1: Survey Info ==================== */}
                {step === 1 && (
                    <>
                        <div className="p-4 space-y-4 overflow-y-auto flex-1">
                            {/* Survey Type */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#3D4B63] dark:text-gray-100">{t('surveys.target_audience')}</label>
                                <select
                                    value={surveyType}
                                    onChange={(e) => setSurveyType(e.target.value)}
                                    disabled={isSubmittingSurvey}
                                    className="w-full p-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-600 outline-none transition-all text-xs text-[#3D4B63] dark:text-gray-100 font-medium"
                                >
                                    <option value="medical_state">{t('surveys.student_audience_option')}</option>
                                    <option value="supervisore">{t('surveys.supervisor_audience_option')}</option>
                                </select>
                            </div>

                            {/* Title */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#3D4B63] dark:text-gray-100">{t('surveys.survey_title_label')}</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    disabled={isSubmittingSurvey}
                                    placeholder={t('surveys.title_placeholder')}
                                    className="w-full p-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-600 outline-none transition-all text-xs dark:text-gray-100"
                                />
                            </div>

                            {/* Description */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#3D4B63] dark:text-gray-100">{t('surveys.description_label')}</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    disabled={isSubmittingSurvey}
                                    placeholder={t('surveys.description_placeholder')}
                                    rows={3}
                                    className="w-full p-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-600 outline-none transition-all text-xs resize-none dark:text-gray-100"
                                />
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-3 bg-gray-50 dark:bg-gray-700/50 flex gap-2 border-t border-gray-100 dark:border-gray-700">
                            <Button
                                onClick={handleCreateSurvey}
                                disabled={isSubmittingSurvey}
                                className="flex-1 py-1.5 text-xs flex justify-center items-center gap-2"
                            >
                                {isSubmittingSurvey ? (
                                    <>
                                        <Loader2 size={14} className="animate-spin" />
                                        {t('surveys.creating')}
                                    </>
                                ) : (
                                    t('surveys.next_create')
                                )}
                            </Button>
                            <button
                                onClick={handleClose}
                                disabled={isSubmittingSurvey}
                                className="px-4 py-1.5 text-gray-500 dark:text-gray-400 font-medium hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-md transition-all text-xs disabled:opacity-50"
                            >
                                {t('common.cancel')}
                            </button>
                        </div>
                    </>
                )}

                {/* ==================== STEP 2: Add Questions ==================== */}
                {step === 2 && (
                    <>
                        <div className="p-4 space-y-4 overflow-y-auto flex-1">
                            {questions.map((q, qIndex) => (
                                <div key={qIndex} className="bg-[#f8faf9] dark:bg-gray-700/30 border border-gray-150 dark:border-gray-600 rounded-lg p-3 space-y-3 relative">
                                    {/* Question header */}
                                    <div className="flex items-center justify-between">
                                        <span className="bg-[#5D8E74] dark:bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                                            {t('surveys.question_number', { number: qIndex + 1 })}
                                        </span>
                                        {questions.length > 1 && !isSubmittingQuestions && (
                                            <button
                                                onClick={() => removeQuestion(qIndex)}
                                                className="text-red-400 dark:text-red-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-1"
                                                title={t('surveys.delete_question')}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>

                                    {/* Question text */}
                                    <input
                                        type="text"
                                        value={q.text}
                                        onChange={(e) => updateQuestionText(qIndex, e.target.value)}
                                        disabled={isSubmittingQuestions}
                                        placeholder={t('surveys.question_placeholder')}
                                        className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-[#5D8E74] dark:focus:ring-green-600 outline-none transition-all text-xs dark:text-gray-100"
                                    />

                                    {/* Question type */}
                                    <div className="flex items-center gap-2">
                                        <label className="text-[10px] font-bold text-[#3D4B63] dark:text-gray-100">{t('surveys.question_type')}</label>
                                        <div className="flex gap-1">
                                            <button
                                                onClick={() => updateQuestionType(qIndex, "Multiple_Choice")}
                                                disabled={isSubmittingQuestions}
                                                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                                                    q.questionType === "Multiple_Choice"
                                                        ? 'bg-[#5D8E74] dark:bg-green-600 text-white shadow-sm'
                                                        : 'bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-500'
                                                }`}
                                            >
                                                {t('surveys.multiple_choice')}
                                            </button>
                                            <button
                                                onClick={() => updateQuestionType(qIndex, "Text")}
                                                disabled={isSubmittingQuestions}
                                                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                                                    q.questionType === "Text"
                                                        ? 'bg-[#5D8E74] dark:bg-green-600 text-white shadow-sm'
                                                        : 'bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-500'
                                                }`}
                                            >
                                                {t('surveys.text_type')}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Choices (only for Multiple_Choice) */}
                                    {q.questionType === "Multiple_Choice" && (
                                        <div className="space-y-2 pr-2">
                                            <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500">{t('surveys.choices')}</label>
                                            {q.choices.map((choice, cIndex) => (
                                                <div key={cIndex} className="flex gap-2 items-center">
                                                    <div className="flex-1 flex items-center bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-md px-2 py-0.5">
                                                        <span className="text-[10px] text-[#5D8E74] dark:text-green-400 font-bold ml-2">{cIndex + 1}</span>
                                                        <input
                                                            type="text"
                                                            value={choice.choise_title}
                                                            onChange={(e) => updateChoiceTitle(qIndex, cIndex, e.target.value)}
                                                            disabled={isSubmittingQuestions}
                                                            placeholder={t('surveys.choice_placeholder', { number: cIndex + 1 })}
                                                            className="w-full bg-transparent p-1.5 text-xs outline-none dark:text-gray-100"
                                                        />
                                                    </div>
                                                    {q.choices.length > 2 && !isSubmittingQuestions && (
                                                        <button
                                                            onClick={() => removeChoice(qIndex, cIndex)}
                                                            className="p-1 text-red-400 dark:text-red-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                            {!isSubmittingQuestions && (
                                                <button
                                                    onClick={() => addChoice(qIndex)}
                                                    className="flex items-center gap-1 text-[#5D8E74] dark:text-green-400 text-[10px] font-bold hover:bg-emerald-50 dark:hover:bg-green-900/30 px-2 py-1 rounded-md transition-all"
                                                >
                                                    <Plus size={12} />
                                                    {t('surveys.add_choice')}
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    {/* Text type info */}
                                    {q.questionType === "Text" && (
                                        <div className="bg-blue-50/50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 rounded-md p-2 text-[10px] text-blue-500 dark:text-blue-400 font-medium">
                                            {t('surveys.text_info')}
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* Add question button */}
                            {!isSubmittingQuestions && (
                                <button
                                    onClick={addQuestion}
                                    className="w-full flex items-center justify-center gap-1.5 text-[#5D8E74] dark:text-green-400 text-[11px] font-bold hover:bg-emerald-50 dark:hover:bg-green-900/30 border border-dashed border-[#5D8E74]/30 dark:border-green-400/30 px-3 py-2.5 rounded-lg transition-all"
                                >
                                    <Plus size={14} />
                                    {t('surveys.add_question')}
                                </button>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-3 bg-gray-50 dark:bg-gray-700/50 flex gap-2 border-t border-gray-100 dark:border-gray-700">
                            <Button
                                onClick={handleSubmitQuestions}
                                disabled={isSubmittingQuestions}
                                className="flex-1 py-1.5 text-xs flex justify-center items-center gap-2"
                            >
                                {isSubmittingQuestions ? (
                                    <>
                                        <Loader2 size={14} className="animate-spin" />
                                        {t('surveys.adding_questions')}
                                    </>
                                ) : (
                                    t('surveys.save_publish')
                                )}
                            </Button>
                            <button
                                onClick={handleClose}
                                disabled={isSubmittingQuestions}
                                className="px-4 py-1.5 text-gray-500 dark:text-gray-400 font-medium hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-md transition-all text-xs disabled:opacity-50"
                            >
                                {t('surveys.skip')}
                            </button>
                        </div>
                    </>
                )}

                {/* ==================== STEP 3: Success ==================== */}
                {step === 3 && (
                    <>
                        <div className="p-8 flex flex-col items-center justify-center gap-4 flex-1">
                            <div className="w-16 h-16 bg-emerald-50 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                                <CheckCircle2 size={32} className="text-[#5D8E74] dark:text-green-400" />
                            </div>
                            <div className="text-center space-y-1.5">
                                <h4 className="text-[#3D4B63] dark:text-gray-100 font-bold text-sm">{t('surveys.success_message')}</h4>
                                <p className="text-gray-400 dark:text-gray-500 text-xs leading-relaxed">
                                    {t('surveys.success_detail', { title, count: questions.length, is_plural: questions.length === 1 ? t('surveys.question_singular') : t('surveys.question_plural') })}
                                </p>
                            </div>
                        </div>
                        <div className="p-3 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700 flex justify-center">
                            <button
                                onClick={handleClose}
                                className="px-6 py-2 bg-[#5D8E74] dark:bg-green-600 text-white rounded-lg text-xs font-bold hover:bg-[#4a735d] dark:hover:bg-green-700 transition-all shadow-sm"
                            >
                                {t('common.close')}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default SurveyBuilderModal;
        