import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/auth.service';
import { apiRequest, getToken } from '../services/api';

const AuthContext = createContext();

function leerSesionInicial() {
    try {
        const token = getToken();
        const sesion = localStorage.getItem('cardj_sesion');
        if (!token || !sesion) return null;
        return JSON.parse(sesion);
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [usuarioActual, setUsuarioActual] = useState(() => leerSesionInicial());
    const [cargandoAuth, setCargandoAuth] = useState(false);

    useEffect(() => {
        if (usuarioActual) {
            localStorage.setItem('cardj_sesion', JSON.stringify(usuarioActual));
        } else {
            localStorage.removeItem('cardj_sesion');
        }
    }, [usuarioActual]);

    const login = async (email, password) => {
        setCargandoAuth(true);
        try {
            const res = await authService.login(email, password);
            const datosSesion = {
                id: res.usuario.id,
                nombre: res.usuario.nombre,
                email: res.usuario.email,
                telefono: res.usuario.telefono || '',
                rol: res.usuario.rol,
                fortalezaPassword: res.usuario.fortalezaPassword,
            };
            setUsuarioActual(datosSesion);
            return { exito: true, usuario: datosSesion, mensaje: res.message };
        } catch (err) {
            return {
                exito: false,
                mensaje: err instanceof Error ? err.message : 'Correo o contraseña incorrectos.',
            };
        } finally {
            setCargandoAuth(false);
        }
    };

    const logout = async () => {
        setCargandoAuth(true);
        try {
            await authService.logout(usuarioActual?.email);
        } finally {
            setUsuarioActual(null);
            setCargandoAuth(false);
        }
    };

    const solicitarRecuperacion = async (email) => {
        try {
            const res = await authService.solicitarRecuperacion(email);
            return {
                exito: true,
                mensaje: res.message,
                codigoRecuperacion: res.codigoRecuperacion,
            };
        } catch (err) {
            return {
                exito: false,
                mensaje: err instanceof Error ? err.message : 'No se pudo enviar la solicitud.',
            };
        }
    };

    const restablecerPassword = async (email, codigo, nuevaPassword) => {
        try {
            const res = await authService.restablecerPassword(email, codigo, nuevaPassword);
            return {
                exito: true,
                mensaje: res.message,
            };
        } catch (err) {
            return {
                exito: false,
                mensaje: err instanceof Error ? err.message : 'No se pudo restablecer la contraseña.',
            };
        }
    };

    const registrarUsuario = async ({ nombre, email, telefono, password }) => {
        try {
            await apiRequest('/usuarios', {
                method: 'POST',
                body: JSON.stringify({
                    nombre,
                    email: email.trim().toLowerCase(),
                    telefono: telefono ? telefono.trim() : undefined,
                    password,
                    rol: 'CLIENTE',
                }),
            });
            return { exito: true, mensaje: 'Cuenta creada exitosamente.' };
        } catch (err) {
            return {
                exito: false,
                mensaje: err instanceof Error ? err.message : 'No se pudo registrar la cuenta.',
            };
        }
    };

    return (
        <AuthContext.Provider
            value={{
                usuarioActual,
                cargandoAuth,
                registrarUsuario,
                login,
                logout,
                solicitarRecuperacion,
                restablecerPassword,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);