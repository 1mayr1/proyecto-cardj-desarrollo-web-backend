import { apiRequest, setToken, clearToken } from './api';

export interface LoginResponse {
    message: string;
    accessToken: string;
    usuario: {
        id: number;
        nombre: string;
        email: string;
        telefono?: string;
        rol: string;
        fortalezaPassword: string;
    };
}

export const authService = {
    async login(email: string, password: string) {
        const res = await apiRequest<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
        });
        if (res.accessToken) {
        setToken(res.accessToken);
        }
        if (res.usuario) {
        localStorage.setItem('cardj_usuario', JSON.stringify(res.usuario));
        }
        return res;
    },
    async logout(email?: string) {
        try {
        await apiRequest('/auth/logout', {
            method: 'POST',
            body: JSON.stringify({ email }),
        });
        } finally {
        clearToken();
        localStorage.removeItem('cardj_usuario');
        }
    },
    solicitarRecuperacion(email: string) {
        return apiRequest<{ message: string; codigoRecuperacion?: string }>(
        '/auth/forgot-password',
        {
            method: 'POST',
            body: JSON.stringify({ email }),
        },
        );
    },
    restablecerPassword(email: string, codigo: string, nuevaPassword: string) {
        return apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, codigo, nuevaPassword }),
        });
    },
};