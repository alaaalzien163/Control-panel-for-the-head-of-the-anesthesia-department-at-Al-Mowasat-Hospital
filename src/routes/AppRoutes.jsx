import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import MainLayout from '../components/layout/PageWrapper';
import PrivateRoute from './PrivateRoute';

const LoginPage = lazy(() => import('../pages/LoginPage'));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage'));
const HodDashboard = lazy(() => import('../pages/HodDashboard'));
const WorkshopsPage = lazy(() => import('../pages/WorkshopsPage'));
const SurveysPage = lazy(() => import('../pages/SurveysPage'));
const SurveyAnswersPage = lazy(() => import('../pages/SurveyAnswersPage'));
const SurveyAnswersDetailPage = lazy(() => import('../pages/SurveyAnswersDetailPage'));
const InternshipsPage = lazy(() => import('../pages/InternshipsPage'));
const StudentsOverview = lazy(() => import('../features/students/components/StudentsOverview'));
const StudentManagementTable = lazy(() => import('../features/students/components/StudentManagement'));
const AllStudentsTable = lazy(() => import('../features/students/components/AllStudentsTable'));
const StudentProgressPage = lazy(() => import('../pages/StudentProgressPage'));
const SupervisorsPage = lazy(() => import('../pages/SupervisorsPage'));
const InfrastructurePage = lazy(() => import('../pages/InfrastructurePage'));
const ShiftsPage = lazy(() => import('../pages/ShiftsPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const ComplaintsPage = lazy(() => import('../pages/ComplaintsPage'));
const ReportsPage = lazy(() => import('../pages/ReportsPage'));

const AppRoutes = () => {
    const location = useLocation();
    const authPaths = ['/login', '/forgot-password', '/reset-password'];
    const isAuthPage = authPaths.includes(location.pathname);
    // مفتاح الانتقال: صفحات تسجيل الدخول تنتقل مع بعضها، والداشبورد يُدار داخلياً
    const pageKey = isAuthPage ? location.pathname : 'app';

    return (
        <Suspense fallback={null}>
            <AnimatePresence mode="wait">
                <Routes location={location} key={pageKey}>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />

                    <Route element={<PrivateRoute />}>
                        <Route element={<MainLayout />}>
                            <Route path="/dashboard" element={<HodDashboard />} />
                            <Route path="/workshops" element={<WorkshopsPage />} />
                            <Route path="/survey" element={<SurveysPage />} />
                            <Route path="/survey-answers" element={<SurveyAnswersPage />} />
                            <Route path="/survey-answers/:id" element={<SurveyAnswersDetailPage />} />
                            <Route path="/students" element={<Navigate to="/students/overview" replace />} />
                            <Route path="/students/overview" element={<StudentsOverview />} />
                            <Route path="/students/all" element={<AllStudentsTable />} />
                            <Route path="/students/:id/progress" element={<StudentProgressPage />} />
                            <Route path="/students/manage" element={<StudentManagementTable />} />
                            <Route path="/supervisors" element={<SupervisorsPage />} />
                            <Route path="/infrastructure" element={<InfrastructurePage />} />
                            <Route path="/shifts" element={<ShiftsPage />} />
                            <Route path="/internships" element={<InternshipsPage />} />
                            <Route path="/complaints" element={<ComplaintsPage />} />
                            <Route path="/reports" element={<ReportsPage />} />
                            <Route path="/profile" element={<ProfilePage />} />
                        </Route>
                    </Route>

                    <Route path="/" element={<Navigate to="/login" replace />} />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </AnimatePresence>
        </Suspense>
    );
};

export default AppRoutes;
