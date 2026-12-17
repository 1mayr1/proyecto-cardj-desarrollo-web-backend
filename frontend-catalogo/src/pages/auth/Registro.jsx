import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    ArrowLeft,
    ShieldAlert,
    CheckCircle2,
    Check,
    X,
} from 'lucide-react';

function evaluarFuerzaPassword(password) {
    if (!password) {
        return { nivel: 'VACIO', etiqueta: '', porcentaje: 0, color: 'bg-transparent', textoColor: '' };
    }

    let puntos = 0;
    const tieneLongitud = password.length >= 8;
    const tieneMayuscula = /[A-Z]/.test(password);
    const tieneNumero = /[0-9]/.test(password);
    const tieneSimbolo = /[^A-Za-z0-9]/.test(password);

    if (password.length >= 6) puntos += 1;
    if (tieneLongitud) puntos += 1;
    if (tieneMayuscula) puntos += 1;
    if (tieneNumero) puntos += 1;
    if (tieneSimbolo) puntos += 1;

    if (puntos <= 2) {
        return {
            nivel: 'DEBIL',
            etiqueta: 'Débil',
            porcentaje: 33,
            color: 'bg-[#743014]',
            textoColor: 'text-[#743014]',
            requisitos: { tieneLongitud, tieneMayuscula, tieneNumero, tieneSimbolo },
        };
    }

    if (puntos === 3 || puntos === 4) {
        return {
            nivel: 'INTERMEDIO',
            etiqueta: 'Intermedio',
            porcentaje: 66,
            color: 'bg-[#84592B]',
            textoColor: 'text-[#84592B]',
            requisitos: { tieneLongitud, tieneMayuscula, tieneNumero, tieneSimbolo },
        };
    }

    return {
        nivel: 'FUERTE',
        etiqueta: 'Fuerte',
        porcentaje: 100,
        color: 'bg-[#9D9167]',
        textoColor: 'text-[#6c6241]',
        requisitos: { tieneLongitud, tieneMayuscula, tieneNumero, tieneSimbolo },
    };
}

export default function Registro() {
    const navigate = useNavigate();
    const { registrarUsuario } = useAuth();

    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [telefono, setTelefono] = useState('');
    const [password, setPassword] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');

    const [mostrarPass, setMostrarPass] = useState(false);
    const [mostrarConfirm, setMostrarConfirm] = useState(false);

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    const evaluacion = evaluarFuerzaPassword(password);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (cargando) return;
        setError('');
        setExito('');

        if (!nombre.trim() || !email.trim() || !telefono.trim() || !password || !confirmarPassword) {
            setError('Todos los campos son obligatorios.');
            return;
        }

        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(email)) {
            setError('Ingresa un correo electrónico válido.');
            return;
        }

        const regexTelefono = /^[0-9+\s-]{7,15}$/;
        if (!regexTelefono.test(telefono)) {
            setError('Ingresa un número de teléfono válido.');
            return;
        }

        if (evaluacion.nivel === 'DEBIL') {
            setError('Tu contraseña es muy débil. Debe alcanzar al menos un nivel Intermedio o Fuerte.');
            return;
        }

        if (password !== confirmarPassword) {
            setError('Las contraseñas ingresadas no coinciden.');
            return;
        }

        setCargando(true);
        const resultado = await registrarUsuario({
            nombre: nombre.trim(),
            email: email.trim(),
            telefono: telefono.trim(),
            password,
        });
        setCargando(false);

        if (!resultado.exito) {
            setError(resultado.mensaje);
            return;
        }

        setExito('¡Cuenta creada con éxito! Redirigiendo al inicio de sesión...');
        setTimeout(() => {
            navigate('/login');
        }, 1800);
    };

    return (
        <div className="min-h-screen bg-[#FAF5EC] text-[#442D1C] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full mx-auto mb-6">
                <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#84592B] hover:text-[#743014] transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver al catálogo CARDJ</span>
                </Link>
            </div>

            <div className="max-w-md w-full mx-auto bg-white/80 backdrop-blur-xs border border-[#E8D1A7] rounded-2xl shadow-lg p-8">
                <div className="text-center mb-6">
                    <span className="font-serif text-3xl font-bold tracking-[0.25em] text-[#442D1C] block">
                        CARDJ
                    </span>
                    <h2 className="mt-4 font-serif text-xl font-semibold text-[#442D1C]">
                        Crear una cuenta
                    </h2>
                    <p className="text-xs text-[#84592B] mt-1">
                        Regístrate para guardar tus medidas y realizar pedidos a medida
                    </p>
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

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                            Nombre Completo
                        </label>
                        <div className="relative">
                            <User className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                disabled={cargando}
                                placeholder="Ej. María Mendoza"
                                className="w-full pl-10 pr-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] placeholder-[#9D9167] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                            Correo Electrónico
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={cargando}
                                placeholder="correo@ejemplo.com"
                                className="w-full pl-10 pr-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] placeholder-[#9D9167] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                            Teléfono / WhatsApp
                        </label>
                        <div className="relative">
                            <Phone className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="tel"
                                value={telefono}
                                onChange={(e) => setTelefono(e.target.value)}
                                disabled={cargando}
                                placeholder="Ej. 70000000"
                                className="w-full pl-10 pr-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] placeholder-[#9D9167] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                            Contraseña
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type={mostrarPass ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={cargando}
                                placeholder="Crea una clave segura"
                                className="w-full pl-10 pr-10 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] placeholder-[#9D9167] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                            />
                            <button
                                type="button"
                                onClick={() => setMostrarPass(!mostrarPass)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#84592B] hover:text-[#442D1C] cursor-pointer"
                            >
                                {mostrarPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>

                        {password.length > 0 && (
                            <div className="mt-2.5 p-3 rounded-xl bg-[#FAF5EC] border border-[#E8D1A7]">
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                    <span className="text-[#84592B] font-medium">Seguridad de la contraseña:</span>
                                    <span className={`font-bold uppercase tracking-wider ${evaluacion.textoColor}`}>
                                        {evaluacion.etiqueta}
                                    </span>
                                </div>

                                <div className="w-full h-2 bg-[#E8D1A7]/60 rounded-full overflow-hidden">
                                    <div className={`h-full transition-all duration-300 ${evaluacion.color}`} style={{ width: `${evaluacion.porcentaje}%` }} />
                                </div>

                                <ul className="mt-2.5 grid grid-cols-2 gap-1 text-[11px] text-[#84592B]">
                                    <li className="flex items-center gap-1">
                                        {evaluacion.requisitos?.tieneLongitud ? <Check className="w-3.5 h-3.5 text-[#6c6241]" /> : <X className="w-3.5 h-3.5 text-[#743014]" />}
                                        <span>Mínimo 8 caracteres</span>
                                    </li>
                                    <li className="flex items-center gap-1">
                                        {evaluacion.requisitos?.tieneMayuscula ? <Check className="w-3.5 h-3.5 text-[#6c6241]" /> : <X className="w-3.5 h-3.5 text-[#743014]" />}
                                        <span>Una mayúscula</span>
                                    </li>
                                    <li className="flex items-center gap-1">
                                        {evaluacion.requisitos?.tieneNumero ? <Check className="w-3.5 h-3.5 text-[#6c6241]" /> : <X className="w-3.5 h-3.5 text-[#743014]" />}
                                        <span>Un número</span>
                                    </li>
                                    <li className="flex items-center gap-1">
                                        {evaluacion.requisitos?.tieneSimbolo ? <Check className="w-3.5 h-3.5 text-[#6c6241]" /> : <X className="w-3.5 h-3.5 text-[#743014]" />}
                                        <span>Un símbolo (*, #, @)</span>
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                            Confirmar Contraseña
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type={mostrarConfirm ? 'text' : 'password'}
                                value={confirmarPassword}
                                onChange={(e) => setConfirmarPassword(e.target.value)}
                                disabled={cargando}
                                placeholder="Repite tu contraseña"
                                className="w-full pl-10 pr-10 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] placeholder-[#9D9167] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                            />
                            <button
                                type="button"
                                onClick={() => setMostrarConfirm(!mostrarConfirm)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#84592B] hover:text-[#442D1C] cursor-pointer"
                            >
                                {mostrarConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={cargando}
                        className="w-full mt-2 py-3 px-4 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] font-medium text-sm tracking-wide transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                    >
                        {cargando ? 'Creando cuenta...' : 'Crear mi cuenta'}
                    </button>
                </form>

                <div className="mt-6 pt-5 border-t border-[#E8D1A7] text-center">
                    <p className="text-xs text-[#84592B]">
                        ¿Ya tienes una cuenta registrada?{' '}
                        <Link to="/login" className="font-semibold text-[#743014] hover:underline">
                            Inicia sesión aquí
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}