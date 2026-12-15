import { useState } from 'react';
import {
    MapPin,
    Phone,
    Mail,
    Clock,
    ChevronDown,
    Send,
    CheckCircle2,
    ShieldAlert,
    HelpCircle,
} from 'lucide-react';

const PREGUNTAS_FRECUENTES = [
    {
        pregunta: '¿Cuáles son los tiempos de entrega de los pedidos?',
        respuesta:
            'Para entregas dentro de la ciudad de La Paz y El Alto, el plazo es de 24 a 48 horas hábiles una vez confirmado el pedido. Para envíos al interior del país mediante flota o courier, el tiempo estimado es de 2 a 4 días hábiles.',
    },
    {
        pregunta: '¿Cómo puedo elegir la talla correcta?',
        respuesta:
            'Dentro de la ficha de cada prenda encontrarás el botón "Guía de Tallas" con las medidas exactas en centímetros (pecho, cintura y largo). Si estás entre dos tallas, te recomendamos elegir la mayor para un calce más cómodo.',
    },
    {
        pregunta: '¿Realizan cambios de talla o devoluciones?',
        respuesta:
            'Sí, aceptamos cambios de talla dentro de los primeros 5 días calendario posteriores a la entrega, siempre que la prenda conserve sus etiquetas originales, sin uso y en perfecto estado.',
    },
    {
        pregunta: '¿Qué métodos de pago aceptan?',
        respuesta:
            'Puedes pagar mediante Transferencia QR Simple, Pago Contra Entrega en efectivo (disponible en área urbana) o directamente al recoger tu pedido en nuestro taller.',
    },
];

export default function Contacto() {
    const [preguntaAbierta, setPreguntaAbierta] = useState(0);
    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [asunto, setAsunto] = useState('Consulta sobre prendas');
    const [mensaje, setMensaje] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');
    const [enviado, setEnviado] = useState(false);

    const handleEnviarConsulta = (e) => {
        e.preventDefault();
        if (enviando) return;
        setError('');
        setEnviado(false);

        if (!nombre.trim() || !email.trim() || !mensaje.trim()) {
            setError('Por favor, completa tu nombre, correo electrónico y mensaje.');
            return;
        }

        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(email)) {
            setError('Ingresa un formato de correo electrónico válido.');
            return;
        }

        if (mensaje.trim().length < 10) {
            setError('Tu mensaje es muy corto. Por favor, detalla un poco más tu consulta.');
            return;
        }

        setEnviando(true);
        setEnviado(true);
        setNombre('');
        setEmail('');
        setMensaje('');
        setEnviando(false);
    };

    return (
        <div className="space-y-12">
            <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9D9167]">
                    Atención al Cliente
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#442D1C] mt-1">
                    ¿En qué podemos ayudarte?
                </h1>
                <p className="text-sm text-[#84592B] mt-2 leading-relaxed">
                    Resuelve tus dudas frecuentes sobre envíos, tallas y cuidados de nuestras prendas, o escríbenos directamente.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-6">
                    <div className="bg-white/80 border border-[#E8D1A7] rounded-3xl p-6 sm:p-8 shadow-2xs">
                        <div className="flex items-center gap-2.5 mb-5">
                            <HelpCircle className="w-5 h-5 text-[#743014]" />
                            <h2 className="font-serif text-xl font-bold text-[#442D1C]">
                                Preguntas Frecuentes
                            </h2>
                        </div>

                        <div className="divide-y divide-[#E8D1A7]">
                            {PREGUNTAS_FRECUENTES.map((item, index) => {
                                const estaAbierta = preguntaAbierta === index;
                                return (
                                    <div key={index} className="py-3.5 first:pt-0 last:pb-0">
                                        <button
                                            type="button"
                                            onClick={() => setPreguntaAbierta(estaAbierta ? -1 : index)}
                                            className="w-full flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#442D1C] hover:text-[#743014] transition-colors cursor-pointer"
                                        >
                                            <span>{item.pregunta}</span>
                                            <ChevronDown
                                                className={`w-4 h-4 text-[#84592B] shrink-0 transition-transform duration-200 ${
                                                    estaAbierta ? 'rotate-180' : ''
                                                }`}
                                            />
                                        </button>

                                        {estaAbierta && (
                                            <p className="mt-2.5 text-xs sm:text-sm text-[#84592B] leading-relaxed">
                                                {item.respuesta}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-[#442D1C] text-[#FAF5EC] rounded-3xl p-6 sm:p-7 space-y-4">
                        <h3 className="font-serif text-lg font-bold text-[#E8D1A7]">
                            Taller y Showroom CARDJ
                        </h3>
                        <div className="space-y-3 text-xs sm:text-sm text-[#FAF5EC]/90">
                            <div className="flex items-start gap-3">
                                <MapPin className="w-4 h-4 text-[#E8D1A7] shrink-0 mt-0.5" />
                                <span>La Paz, Bolivia — Atención previa coordinación</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="w-4 h-4 text-[#E8D1A7] shrink-0" />
                                <span>+591 70004561 (Llamadas y WhatsApp)</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail className="w-4 h-4 text-[#E8D1A7] shrink-0" />
                                <span>contacto@cardj.com</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Clock className="w-4 h-4 text-[#E8D1A7] shrink-0" />
                                <span>Lunes a Sábado: 09:00 a 19:00</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-6 bg-white/85 border border-[#E8D1A7] rounded-3xl p-6 sm:p-8 shadow-2xs">
                    <h2 className="font-serif text-xl font-bold text-[#442D1C]">
                        Envíanos un Mensaje
                    </h2>
                    <p className="text-xs text-[#84592B] mt-1 mb-6">
                        Completa el formulario y te responderemos a la brevedad posible.
                    </p>

                    {error && (
                        <div className="mb-5 p-3.5 rounded-xl bg-[#743014]/10 border border-[#743014]/30 text-[#743014] flex items-center gap-2 text-xs font-medium">
                            <ShieldAlert className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {enviado && (
                        <div className="mb-5 p-4 rounded-xl bg-[#9D9167]/20 border border-[#9D9167] text-[#442D1C] flex items-center gap-2.5 text-xs font-medium">
                            <CheckCircle2 className="w-5 h-5 shrink-0 text-[#6c6241]" />
                            <span>
                                ¡Mensaje enviado con éxito! Nuestro equipo se pondrá en contacto contigo pronto.
                            </span>
                        </div>
                    )}

                    <form onSubmit={handleEnviarConsulta} className="space-y-4" noValidate>
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1.5">
                                Nombre Completo
                            </label>
                            <input
                                type="text"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                disabled={enviando}
                                placeholder="Tu nombre"
                                className="w-full px-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1.5">
                                Correo Electrónico
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={enviando}
                                placeholder="tu@correo.com"
                                className="w-full px-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1.5">
                                Motivo de Consulta
                            </label>
                            <select
                                value={asunto}
                                onChange={(e) => setAsunto(e.target.value)}
                                disabled={enviando}
                                className="w-full px-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                            >
                                <option value="Consulta sobre prendas">Consulta sobre tallas o prendas</option>
                                <option value="Estado de mi pedido">Seguimiento de un pedido</option>
                                <option value="Cambios y devoluciones">Cambios y devoluciones</option>
                                <option value="Ventas al por mayor">Pedidos corporativos / por mayor</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1.5">
                                Mensaje
                            </label>
                            <textarea
                                rows={4}
                                value={mensaje}
                                onChange={(e) => setMensaje(e.target.value)}
                                disabled={enviando}
                                placeholder="Escribe aquí tu consulta"
                                className="w-full px-4 py-2.5 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={enviando}
                            className="w-full py-3.5 px-4 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                        >
                            <Send className="w-4 h-4" />
                            <span>{enviando ? 'Enviando...' : 'Enviar Consulta'}</span>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}