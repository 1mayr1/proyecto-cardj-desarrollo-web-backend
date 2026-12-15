import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    RefreshCw,
    ShieldAlert,
    ArrowLeft,
    Clock,
} from 'lucide-react';

function generarCodigoCaptcha() {
    const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let resultado = '';
    for (let i = 0; i < 5; i++) {
        resultado += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
    return resultado;
}

export default function Login() {
    const navigate = useNavigate();
    const { login, cargandoAuth } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [mostrarPassword, setMostrarPassword] = useState(false);

    const [captchaGenerado, setCaptchaGenerado] = useState(() => generarCodigoCaptcha());
    const [captchaInput, setCaptchaInput] = useState('');

    const [intentosFallidos, setIntentosFallidos] = useState(0);
    const [segundosBloqueo, setSegundosBloqueo] = useState(0);
    const [errorMensaje, setErrorMensaje] = useState('');

    const MAX_INTENTOS = 3;
    const TIEMPO_CASTIGO = 30;

    useEffect(() => {
        if (segundosBloqueo <= 0) return;

        const intervalo = setInterval(() => {
            setSegundosBloqueo((prev) => {
                if (prev <= 1) {
                    clearInterval(intervalo);
                    setIntentosFallidos(0);
                    setErrorMensaje('');
                    setCaptchaGenerado(generarCodigoCaptcha());
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(intervalo);
    }, [segundosBloqueo]);

    const registrarFallo = (mensaje) => {
        const nuevosIntentos = intentosFallidos + 1;
        setIntentosFallidos(nuevosIntentos);
        setCaptchaInput('');
        setCaptchaGenerado(generarCodigoCaptcha());

        if (nuevosIntentos >= MAX_INTENTOS) {
            setSegundosBloqueo(TIEMPO_CASTIGO);
            setErrorMensaje(
                `Has superado los ${MAX_INTENTOS} intentos permitidos. El acceso está bloqueado temporalmente.`
            );
        } else {
            setErrorMensaje(
                `${mensaje} (Intento ${nuevosIntentos} de ${MAX_INTENTOS})`
            );
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (segundosBloqueo > 0 || cargandoAuth) return;
        setErrorMensaje('');

        if (!email.trim() || !password.trim() || !captchaInput.trim()) {
            setErrorMensaje('Por favor, completa todos los campos obligatorios.');
            return;
        }

        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(email)) {
            setErrorMensaje('Ingresa un formato de correo electrónico válido.');
            return;
        }

        if (captchaInput.toUpperCase() !== captchaGenerado) {
            registrarFallo('El código CAPTCHA ingresado no coincide.');
            return;
        }

        const resultado = await login(email.trim(), password);

        if (!resultado.exito) {
            registrarFallo(resultado.mensaje);
            return;
        }

        if (resultado.usuario.rol === 'ADMIN') {
            navigate('/admin/dashboard');
        } else {
            navigate('/');
        }
    };

    const estaBloqueado = segundosBloqueo > 0;

    return (
        <div className="min-h-screen bg-[#FAF5EC] text-[#442D1C] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full mx-auto mb-6">
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#84592B] hover:text-[#743014] transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver al catálogo CARDJ</span>
                </Link>
            </div>

            <div className="max-w-md w-full mx-auto bg-white/80 backdrop-blur-xs border border-[#E8D1A7] rounded-2xl shadow-lg p-8">
                <div className="text-center mb-8">
                    <span className="font-serif text-3xl font-bold tracking-[0.25em] text-[#442D1C] block">
                        CARDJ
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#84592B] block mt-1">
                        Taller & Diseño
                    </span>
                    <h2 className="mt-5 font-serif text-xl font-semibold text-[#442D1C]">
                        Bienvenido de nuevo
                    </h2>
                    <p className="text-xs text-[#84592B] mt-1">
                        Ingresa tus credenciales para continuar
                    </p>
                </div>

                {estaBloqueado && (
                    <div className="mb-6 p-4 rounded-xl bg-[#743014] text-[#FAF5EC] flex items-start gap-3">
                        <Clock className="w-6 h-6 shrink-0 mt-0.5 text-[#E8D1A7] animate-pulse" />
                        <div className="text-xs leading-relaxed">
                            <p className="font-bold uppercase tracking-wider text-sm mb-1">
                                Sistema Bloqueado
                            </p>
                            <p>{errorMensaje}</p>
                            <p className="mt-2 font-mono text-base font-bold text-[#E8D1A7]">
                                Disponible en: 00:{segundosBloqueo < 10 ? `0${segundosBloqueo}` : segundosBloqueo}s
                            </p>
                        </div>
                    </div>
                )}

                {!estaBloqueado && errorMensaje && (
                    <div className="mb-5 p-3.5 rounded-xl bg-[#743014]/10 border border-[#743014]/30 text-[#743014] flex items-center gap-2.5 text-xs font-medium">
                        <ShieldAlert className="w-5 h-5 shrink-0" />
                        <span>{errorMensaje}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1.5">
                            Correo Electrónico
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={estaBloqueado || cargandoAuth}
                                placeholder="ejemplo@correo.com"
                                className="w-full pl-10 pr-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] placeholder-[#9D9167] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C]">
                                Contraseña
                            </label>
                            <Link
                                to="/recuperar-clave"
                                className="text-xs font-medium text-[#743014] hover:underline"
                            >
                                ¿Olvidaste tu contraseña?
                            </Link>
                        </div>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type={mostrarPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={estaBloqueado || cargandoAuth}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-10 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] placeholder-[#9D9167] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                            />
                            <button
                                type="button"
                                onClick={() => setMostrarPassword(!mostrarPassword)}
                                disabled={estaBloqueado || cargandoAuth}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#84592B] hover:text-[#442D1C] cursor-pointer"
                                aria-label="Mostrar u ocultar contraseña"
                            >
                                {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAF5EC] border border-[#E8D1A7]">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#84592B] mb-2">
                            Verificación de Seguridad (CAPTCHA)
                        </label>
                        <div className="flex items-center gap-3">
                            <div className="flex-1 h-11 bg-[#E8D1A7]/60 border border-[#9D9167]/40 rounded-lg flex items-center justify-center select-none relative overflow-hidden">
                                <span className="font-mono text-xl font-bold tracking-[0.35em] text-[#442D1C] line-through decoration-[#743014]/50 italic">
                                    {captchaGenerado}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={() => setCaptchaGenerado(generarCodigoCaptcha())}
                                disabled={estaBloqueado || cargandoAuth}
                                className="p-2.5 rounded-lg bg-[#E8D1A7]/50 hover:bg-[#E8D1A7] text-[#442D1C] transition-colors cursor-pointer disabled:opacity-50"
                                title="Generar nuevo código"
                            >
                                <RefreshCw className="w-4 h-4" />
                            </button>

                            <input
                                type="text"
                                maxLength={5}
                                value={captchaInput}
                                onChange={(e) => setCaptchaInput(e.target.value)}
                                disabled={estaBloqueado || cargandoAuth}
                                placeholder="Código"
                                className="w-28 px-3 py-2 bg-white border border-[#E8D1A7] rounded-lg text-sm font-mono uppercase text-center text-[#442D1C] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={estaBloqueado || cargandoAuth}
                        className="w-full py-3 px-4 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] font-medium text-sm tracking-wide transition-colors shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {estaBloqueado
                            ? 'Acceso Bloqueado Temporalmente'
                            : cargandoAuth
                            ? 'Verificando...'
                            : 'Iniciar Sesión'}
                    </button>
                </form>

                <div className="mt-6 pt-5 border-t border-[#E8D1A7] text-center">
                    <p className="text-xs text-[#84592B]">
                        ¿Aún no tienes una cuenta en CARDJ?{' '}
                        <Link to="/registro" className="font-semibold text-[#743014] hover:underline">
                            Regístrate aquí
                        </Link>
                    </p>
                </div>

                <div className="mt-4 p-2.5 rounded-lg bg-[#9D9167]/15 text-[11px] text-[#442D1C] text-center">
                    <p className="font-semibold">Asegúrate de tener usuarios creados en MySQL:</p>
                    <p>Puedes registrarlos vía <span className="font-mono">/registro</span> o <span className="font-mono">POST /usuarios</span></p>
                </div>
            </div>
        </div>
    );
}