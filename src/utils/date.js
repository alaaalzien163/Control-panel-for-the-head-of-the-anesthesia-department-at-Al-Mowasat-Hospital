/**
 * توطين التواريخ في مكان واحد.
 *
 * ملاحظتان مهمتان:
 * - نستخدم 'ar-EG' للعربية لأنها تقويم ميلادي. ('ar-SA' يعطي تقويماً هجرياً،
 *   وكان سبب اختلاف التواريخ بين الصفحات.)
 * - نقارن على الجزء الأول من رمز اللغة فقط، لأن كاشف اللغة قد يعطي 'en-US'
 *   أو 'ar-EG' فتفشل المقارنة المباشرة مع 'ar'.
 */
const LOCALES = {
    ar: 'ar-EG',
    en: 'en-US',
};

const DEFAULT_LOCALE = LOCALES.ar;

export const resolveLocale = (language) => {
    const base = String(language || '').split('-')[0].toLowerCase();
    return LOCALES[base] || DEFAULT_LOCALE;
};

/** يحوّل أي قيمة إلى Date صالح، أو null إذا كانت فارغة أو غير صالحة. */
const toDate = (value) => {
    if (value === null || value === undefined || value === '') return null;
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

/** قوالب التاريخ الجاهزة. */
const DATE_PRESETS = {
    // 1 يناير 2026
    long: { day: 'numeric', month: 'long', year: 'numeric' },
    // 1 ينا 2026
    short: { year: 'numeric', month: 'short', day: 'numeric' },
    // الخميس، 1 يناير 2026
    weekday: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
    // 1/1/2026 (الشكل الافتراضي للغة)
    default: undefined,
};

const TIME_OPTIONS = { hour: '2-digit', minute: '2-digit', hour12: true };

/** تاريخ فقط. */
export const formatDate = (value, language, { preset = 'long', fallback = '' } = {}) => {
    const date = toDate(value);
    if (!date) return fallback;
    return date.toLocaleDateString(resolveLocale(language), DATE_PRESETS[preset]);
};

/** وقت فقط (12 ساعة). */
export const formatTime = (value, language, { fallback = '' } = {}) => {
    const date = toDate(value);
    if (!date) return fallback;
    return date.toLocaleTimeString(resolveLocale(language), TIME_OPTIONS);
};

/** تاريخ ووقت معاً. */
export const formatDateTime = (value, language, { preset = 'long', fallback = '' } = {}) => {
    const date = toDate(value);
    if (!date) return fallback;
    return date.toLocaleString(resolveLocale(language), {
        ...DATE_PRESETS[preset],
        ...TIME_OPTIONS,
    });
};

const pad = (n) => String(n).padStart(2, '0');

/**
 * طابع زمني ثابت الشكل `YYYY-MM-DD | HH:MM` بأرقام لاتينية،
 * للسجلات التقنية حيث الترتيب والمقارنة أهم من التوطين.
 */
export const formatTimestamp = (value, { fallback = '' } = {}) => {
    const date = toDate(value);
    if (!date) return fallback;
    const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    return `${day} | ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
