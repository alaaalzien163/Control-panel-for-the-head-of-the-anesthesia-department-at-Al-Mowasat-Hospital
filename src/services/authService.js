import api from './api';

export const forgotPassword = async (email) => {
    const response = await api.post('/forgotpassword', { email });
    return response.data;
};

export const resetPassword = async (token, password, passwordConfirmation) => {
    const response = await api.post('/resetpassword', {
        token,
        password,
        password_confirmation: passwordConfirmation,
    });
    return response.data;
};