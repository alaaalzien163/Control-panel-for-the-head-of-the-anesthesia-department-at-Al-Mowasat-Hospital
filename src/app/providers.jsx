import React from 'react';
// إذا كنت لم تجهز الـ Store بعد، اجعل الملف هكذا مؤقتاً:
const Providers = ({ children }) => {
    return (
        <>
            {children}
        </>
    );
};

export default Providers;