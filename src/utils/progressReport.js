/**
 * يفرد شجرة تقدم الطالب (ستاج ← فئة ← حالة طبية ← إجراء) إلى مجموعات:
 * مجموعة واحدة لكل ستاج، وداخلها صفوف جدول جاهزة مع حساب rowSpan
 * حتى يُطبع اسم الفئة/الحالة مرة واحدة فقط.
 *
 * كل صف يحتوي:
 * - showCategory / categorySpan : هل نرسم خلية الفئة في هذا الصف وبكم صف تمتد
 * - showState / stateSpan       : نفس الفكرة للحالة الطبية وعدد الإنجاز
 * - procedure                   : الإجراء، أو null إذا كانت المجموعة فارغة
 * - emptyKey                    : مفتاح الترجمة الذي يوضح سبب الفراغ
 */

/**
 * السيرفر يعيد procedures كمصفوفة داخل مصفوفة: [[{...}]].
 * flat يتعامل مع الشكل المتداخل والمسطّح معاً، ثم نستبعد أي عنصر ليس كائناً
 * حتى لا يتحول [[]] إلى صف وهمي.
 */
const flattenProcedures = (procedures) => {
    if (!Array.isArray(procedures)) return [];
    return procedures
        .flat(Infinity)
        .filter((item) => item && typeof item === 'object' && !Array.isArray(item));
};

/** يبني صفوف ستاج واحد. prefix يضمن عدم تكرار المفاتيح بين الستاجات. */
const buildStageRows = (categories, prefix) => {
    const rows = [];

    (Array.isArray(categories) ? categories : []).forEach((category) => {
        const states = category.medical_states || [];

        // فئة بلا حالات طبية: سطر واحد يوضح ذلك بدل الاختفاء الصامت
        if (!states.length) {
            rows.push({
                key: `${prefix}-category-${category.category_id}`,
                category,
                categorySpan: 1,
                showCategory: true,
                state: null,
                stateSpan: 1,
                showState: true,
                emptyKey: 'students.no_states',
                procedure: null,
            });
            return;
        }

        const categorySpan = states.reduce(
            (total, state) => total + Math.max(flattenProcedures(state.procedures).length, 1),
            0
        );
        let isFirstRowOfCategory = true;

        states.forEach((state) => {
            const procedures = flattenProcedures(state.procedures);
            const stateSpan = Math.max(procedures.length, 1);

            // حالة طبية بلا إجراءات مسجّلة
            if (!procedures.length) {
                rows.push({
                    key: `${prefix}-state-${state.medical_state_id}`,
                    category,
                    categorySpan,
                    showCategory: isFirstRowOfCategory,
                    state,
                    stateSpan,
                    showState: true,
                    emptyKey: 'students.no_procedures',
                    procedure: null,
                });
                isFirstRowOfCategory = false;
                return;
            }

            procedures.forEach((procedure, index) => {
                // pivot_id أصبح null دائماً، و evaluation_id هو المعرّف الفريد الجديد
                const procedureKey =
                    procedure.evaluation_id ?? procedure.pivot_id ?? `${state.medical_state_id}-${index}`;

                rows.push({
                    key: `${prefix}-procedure-${procedureKey}`,
                    category,
                    categorySpan,
                    showCategory: isFirstRowOfCategory,
                    state,
                    stateSpan,
                    showState: index === 0,
                    emptyKey: null,
                    procedure,
                });
                isFirstRowOfCategory = false;
            });
        });
    });

    return rows;
};

/**
 * يحوّل stages القادمة من /student/{id}/progress إلى مجموعات عرض.
 * يعيد [] عند غياب البيانات، مع تحذير في الطرفية إذا وُجدت ستاجات
 * ولم يُستخرج منها أي صف — حتى لا يتكرر عطل "لا توجد بيانات" الصامت.
 */
export const buildReportGroups = (stages = []) => {
    const list = Array.isArray(stages) ? stages : [];

    const groups = list.map((stage, index) => {
        const stageId = stage?.stage_id ?? index + 1;
        return {
            key: `stage-${stage?.stage_student_id ?? stageId}`,
            stageId,
            stageStudentId: stage?.stage_student_id ?? null,
            evaluatedCount: stage?.evaluated_count ?? 0,
            rows: buildStageRows(stage?.categories, `s${index}`),
        };
    });

    if (list.length > 0 && groups.every((group) => group.rows.length === 0)) {
        console.warn(
            '[progressReport] وصلت ستاجات لكن لم يُستخرج أي صف. تحقّق من شكل استجابة /student/{id}/progress.'
        );
    }

    return groups;
};
