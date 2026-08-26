import React from 'react';
import { useTranslation } from 'react-i18next';
import BackButton from '../components/ui/BackButton';
import HospitalManager from '../features/hospitals/components/HospitalManager';
import StateManager from '../features/stages/components/StateManager';


const InfrastructurePage = () => {
    const { i18n } = useTranslation();
    return (
        <div className="max-w-5xl mx-auto space-y-12 py-8 px-4" dir={i18n.dir()}>
            <BackButton to="/dashboard" className="mb-2" />
            {/*  المستشفيات */}
            <section className="space-y-4">
                <HospitalManager />
            </section>

            {/* الحالات الطبية */}
            <section className="space-y-4">
                <StateManager />
            </section>
        </div>
    );
};

export default InfrastructurePage;
