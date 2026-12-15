import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    Mail,
    Lock,
    KeyRound,
    Eye,
    EyeOff,
    ArrowLeft,
    ShieldAlert,
    CheckCircle2,
    Send,
} from 'lucide-react';

function esPasswordSegura(password) {
    let puntos = 0;
    if (password.length >= 6) puntos += 1;
    if (password.length >= 8) puntos += 1;
    if (/[A-Z]/.test(password)) puntos += 1;
    if (/[0-9]/.test(password)) puntos += 1;
    if (/[^A-Za-z0-9]/.test(password)) puntos += 1;
    return puntos >= 3;
}

export default function RecuperarClave() {
    const navigate = useNavigate();
    const { solicitarRecuperacion, restablecerPassword } = useAuth();

    const [paso, setPaso] = useState(1);

    const [email, setEmail] = useState('');
    const [codigoGenerado, setCodigoGenerado] = useState('');
    const [codigoInput, setCodigoInput] = useState('');
    const [nuevaPassword, setNuevaPassword] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');

    const [mostrarPass, setMostrarPass] = useState(false);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    const handleEnviarCodigo = async (e) => {
        e.preventDefault();
        if (cargando) return;
        setError('');

        if (!email.trim()) {
            setError('Ingresa tu correo electrónico registrado.');
            return;
        }

        setCargando(true);
        const res = await solicitarRecuperacion(email.trim());
        setCargando(false);

        if (!res.exito) {
            setError(res.mensaje);
            return;
        }

        setCodigoGenerado(res.codigoRecuperacion || '');
        setPaso(2);
    };

    const handleVerificarCodigo = (e) => {
        e.preventDefault();
        setError('');

        if (codigoInput.trim().length !== 6) {
            setError('Ingresa el código de verificación de 6 dígitos.');
            return;
        }
        if (codigoGenerado && codigoInput.trim() !== codigoGenerado) {
            setError('El código de verificación es incorrecto. Inténtalo nuevamente.');
            return;
        }
        setPaso(3);
    };

    const handleCambiarPassword = async (e) => {
        e.preventDefault();
        if (cargando) return;
        setError('');

        if (!nuevaPassword || !confirmarPassword) {
            setError('Completa ambos campos de contraseña.');
            return;
        }

        if (!esPasswordSegura(nuevaPassword)) {
            setError(
                'La nueva contraseña es muy débil. Usa al menos 6 caracteres combinando mayúsculas, números o símbolos.'
            );
            return;
        }

        if (nuevaPassword !== confirmarPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        setCargando(true);
        const resultado = await restablecerPassword(
            email.trim(),
            codigoInput.trim(),
            nuevaPassword,
        );
        setCargando(false);

        if (!resultado.exito) {
            setError(resultado.mensaje);
            return;
        }

        setExito('¡Contraseña restablecida con éxito! Redirigiendo al inicio de sesión...');
        setTimeout(() => {
            navigate('/login');
        }, 1800);
    };

    return (
        <div className="min-h-screen bg-[#FAF5EC] text-[#442D1C] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full mx-auto mb-6">
                <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#84592B] hover:text-[#743014] transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver al Inicio de Sesión</span>
                </Link>
            </div>

            <div className="max-w-md w-full mx-auto bg-white/80 backdrop-blur-xs border border-[#E8D1A7] rounded-2xl shadow-lg p-8">
                <div className="text-center mb-6">
                    <span className="font-serif text-3xl font-bold tracking-[0.25em] text-[#442D1C] block">
                        CARDJ
                    </span>
                    <h2 className="mt-4 font-serif text-xl font-semibold text-[#442D1C]">
                        Recuperar Contraseña
                    </h2>
                    <p className="text-xs text-[#84592B] mt-1">
                        Paso {paso} de 3 —{' '}
                        {paso === 1 && 'Identifica tu cuenta'}
                        {paso === 2 && 'Verifica tu identidad'}
                        {paso === 3 && 'Crea una nueva clave'}
                    </p>

                    <div className="flex gap-2 mt-4">
                        <div className={`h-1.5 flex-1 rounded-full ${paso >= 1 ? 'bg-[#743014]' : 'bg-[#E8D1A7]'}`} />
                        <div className={`h-1.5 flex-1 rounded-full ${paso >= 2 ? 'bg-[#743014]' : 'bg-[#E8D1A7]'}`} />
                        <div className={`h-1.5 flex-1 rounded-full ${paso >= 3 ? 'bg-[#743014]' : 'bg-[#E8D1A7]'}`} />
                    </div>
                </div>

                {error && (
                    <div className="mb-5 p-3.5 rounded-xl bg-[#743014]/10 border border-[#743014]/30 text-[#743014] flex items-center gap-2.5 text-xs font-medium">
                        <ShieldAlert className="w-5 h-5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {exito && (
                    <div className="mb-5 p-3.5 rounded-xl bg-[#9D9167]/20 border border-[#9D9167] text-[#442D1C] flex items-center gap-2.5 text-xs font-medium">
                        <CheckCircle2 className="w-5 h-5 shrink-0 text-[#6c6241]" />
                        <span>{exito}</span>
                    </div>
                )}

                {paso === 1 && (
                    <form onSubmit={handleEnviarCodigo} className="space-y-5" noValidate>
                        <p className="text-xs text-[#84592B] leading-relaxed">
                            Ingresa el correo electrónico con el que te registraste y te enviaremos un código temporal de verificación.
                        </p>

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
                                    disabled={cargando}
                                    placeholder="ejemplo@correo.com"
                                    className="w-full pl-10 pr-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] placeholder-[#9D9167] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={cargando}
                            className="w-full py-3 px-4 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] font-medium text-sm flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                        >
                            <Send className="w-4 h-4" />
                            <span>{cargando ? 'Generando código...' : 'Enviar código de verificación'}</span>
                        </button>
                    </form>
                )}

                {paso === 2 && (
                    <form onSubmit={handleVerificarCodigo} className="space-y-5" noValidate>
                        {codigoGenerado && (
                            <div className="p-3.5 rounded-xl bg-[#E8D1A7]/40 border border-[#9D9167]/50 text-xs text-[#442D1C]">
                                <p className="font-semibold text-[#743014]">Simulación de correo enviado a {email}:</p>
                                <p className="mt-1">
                                    Tu código de seguridad CARDJ es:{' '}
                                    <span className="font-mono font-bold text-base tracking-widest bg-white px-2 py-0.5 rounded border border-[#E8D1A7]">
                                        {codigoGenerado}
                                    </span>
                                </p>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1.5">
                                Código de 6 dígitos
                            </label>
                            <div className="relative">
                                <KeyRound className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    maxLength={6}
                                    value={codigoInput}
                                    onChange={(e) => setCodigoInput(e.target.value)}
                                    placeholder="000000"
                                    className="w-full pl-10 pr-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-base font-mono tracking-[0.3em] text-center text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setPaso(1);
                                    setError('');
                                }}
                                className="w-1/3 py-2.5 px-3 rounded-xl border border-[#E8D1A7] text-xs font-semibold text-[#84592B] hover:bg-[#E8D1A7]/30 cursor-pointer"
                            >
                                Cambiar correo
                            </button>
                            <button
                                type="submit"
                                className="flex-1 py-2.5 px-4 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] font-medium text-sm transition-colors cursor-pointer"
                            >
                                Verificar Código
                            </button>
                        </div>
                    </form>
                )}

                {paso === 3 && (
                    <form onSubmit={handleCambiarPassword} className="space-y-4" noValidate>
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1.5">
                                Nueva Contraseña
                            </label>
                            <div className="relative">
                                <Lock className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type={mostrarPass ? 'text' : 'password'}
                                    value={nuevaPassword}
                                    onChange={(e) => setNuevaPassword(e.target.value)}
                                    disabled={cargando}
                                    placeholder="Mínimo 6 caracteres, mayúscula y número"
                                    className="w-full pl-10 pr-10 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                                />
                                <button
                                    type="button"
                                    onClick={() => setMostrarPass(!mostrarPass)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#84592B] cursor-pointer"
                                >
                                    {mostrarPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1.5">
                                Confirmar Nueva Contraseña
                            </label>
                            <div className="relative">
                                <Lock className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type={mostrarPass ? 'text' : 'password'}
                                    value={confirmarPassword}
                                    onChange={(e) => setConfirmarPassword(e.target.value)}
                                    disabled={cargando}
                                    placeholder="Repite tu nueva contraseña"
                                    className="w-full pl-10 pr-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={cargando}
                            className="w-full mt-2 py-3 px-4 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] font-medium text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                        >
                            {cargando ? 'Guardando...' : 'Guardar Nueva Contraseña'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}