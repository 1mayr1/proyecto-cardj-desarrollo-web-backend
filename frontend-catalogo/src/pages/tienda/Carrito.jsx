import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import {
    Trash2,
    Plus,
    Minus,
    ShoppingBag,
    ArrowLeft,
    CheckCircle2,
    ShieldAlert,
    MapPin,
    Phone,
    User,
    Mail,
    CreditCard,
} from 'lucide-react';

export default function Carrito() {
    const {
        carrito,
        totalCarrito,
        actualizarCantidadCarrito,
        eliminarDelCarrito,
        vaciarCarrito,
        crearPedido,
    } = useStore();
    const { usuarioActual } = useAuth();

    const [clienteNombre, setClienteNombre] = useState('');
    const [clienteEmail, setClienteEmail] = useState('');
    const [telefono, setTelefono] = useState('');
    const [direccion, setDireccion] = useState('');
    const [metodoPago, setMetodoPago] = useState('Transferencia QR');

    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');
    const [pedidoConfirmado, setPedidoConfirmado] = useState(null);

    useEffect(() => {
        if (usuarioActual) {
            setClienteNombre(usuarioActual.nombre || '');
            setClienteEmail(usuarioActual.email || '');
            setTelefono(usuarioActual.telefono || '');
        }
    }, [usuarioActual]);

    const handleConfirmarPedido = async (e) => {
        e.preventDefault();
        if (enviando) return;
        setError('');

        if (!clienteNombre.trim() || !clienteEmail.trim() || !telefono.trim() || !direccion.trim()) {
            setError('Por favor, completa todos los datos de contacto y dirección de entrega.');
            return;
        }

        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(clienteEmail)) {
            setError('Ingresa un correo electrónico válido para enviarte el seguimiento.');
            return;
        }

        const regexTelefono = /^[0-9+\s-]{7,15}$/;
        if (!regexTelefono.test(telefono)) {
            setError('Ingresa un número de teléfono o WhatsApp válido.');
            return;
        }

        if (direccion.trim().length < 8) {
            setError('Por favor, detalla mejor la dirección de entrega (zona, calle y número).');
            return;
        }

        setEnviando(true);
        try {
            const ordenCreada = await crearPedido({
                clienteNombre: clienteNombre.trim(),
                clienteEmail: clienteEmail.trim(),
                telefono: telefono.trim(),
                direccion: direccion.trim(),
                metodoPago,
            });
            setPedidoConfirmado(ordenCreada);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'No se pudo procesar el pedido. Verifica el stock e inténtalo de nuevo.'
            );
        } finally {
            setEnviando(false);
        }
    };

    if (pedidoConfirmado) {
        return (
            <div className="max-w-xl mx-auto my-8 bg-white/85 border border-[#E8D1A7] rounded-3xl p-8 sm:p-10 text-center shadow-sm">
                <div className="w-16 h-16 rounded-full bg-[#9D9167]/25 text-[#6c6241] flex items-center justify-center mx-auto mb-5">
                    <CheckCircle2 className="w-9 h-9" />
                </div>

                <span className="inline-block px-3 py-1 rounded-full bg-[#E8D1A7]/50 text-[#743014] text-xs font-bold uppercase tracking-widest mb-2">
                    Pedido Registrado
                </span>

                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#442D1C]">
                    ¡Gracias por tu compra en CARDJ!
                </h2>

                <p className="text-sm text-[#84592B] mt-2 leading-relaxed">
                    Hemos recibido tu orden correctamente. Nuestro equipo de taller preparará tus prendas y nos comunicaremos contigo para coordinar la entrega.
                </p>

                <div className="mt-6 p-5 rounded-2xl bg-[#FAF5EC] border border-[#E8D1A7] text-left space-y-2.5 text-xs">
                    <div className="flex justify-between border-b border-[#E8D1A7]/70 pb-2">
                        <span className="text-[#84592B]">Código de Orden:</span>
                        <span className="font-mono font-bold text-sm text-[#743014]">
                            {pedidoConfirmado.id}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[#84592B]">Destinatario:</span>
                        <span className="font-semibold text-[#442D1C]">{pedidoConfirmado.clienteNombre}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[#84592B]">Dirección de entrega:</span>
                        <span className="font-medium text-[#442D1C] text-right max-w-[60%]">
                            {pedidoConfirmado.direccion}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[#84592B]">Método de pago:</span>
                        <span className="font-medium text-[#442D1C]">{pedidoConfirmado.metodoPago}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#E8D1A7]/70 text-sm">
                        <span className="font-bold text-[#442D1C]">Total Pagado / A Pagar:</span>
                        <span className="font-bold text-[#743014]">Bs. {pedidoConfirmado.total}</span>
                    </div>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                        to="/"
                        className="px-6 py-3 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] text-xs font-semibold uppercase tracking-wider transition-colors"
                    >
                        Seguir Explorando Catálogo
                    </Link>
                    {usuarioActual && (
                        <Link
                            to="/mi-perfil"
                            className="px-6 py-3 rounded-xl bg-[#E8D1A7]/60 hover:bg-[#E8D1A7] text-[#442D1C] text-xs font-semibold uppercase tracking-wider transition-colors"
                        >
                            Ver Estado de mi Pedido
                        </Link>
                    )}
                </div>
            </div>
        );
    }

    if (carrito.length === 0) {
        return (
            <div className="max-w-lg mx-auto my-12 bg-white/70 border border-[#E8D1A7] rounded-3xl p-10 text-center">
                <div className="w-16 h-16 rounded-full bg-[#E8D1A7]/40 text-[#84592B] flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-8 h-8" />
                </div>
                <h2 className="font-serif text-2xl font-bold text-[#442D1C]">
                    Tu bolsa de compras está vacía
                </h2>
                <p className="text-sm text-[#84592B] mt-2">
                    Aún no has seleccionado ninguna prenda de nuestra colección.
                </p>
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Ir al Catálogo CARDJ</span>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#84592B] hover:text-[#743014] mb-2"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Seguir comprando</span>
                    </Link>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#442D1C]">
                        Tu Bolsa de Compras
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={vaciarCarrito}
                    disabled={enviando}
                    className="self-start sm:self-auto text-xs font-medium text-[#743014] hover:underline cursor-pointer disabled:opacity-50"
                >
                    Vaciar carrito
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-4">
                    {carrito.map((item) => (
                        <div
                            key={item.idItem}
                            className="bg-white/80 border border-[#E8D1A7] rounded-2xl p-4 sm:p-5 flex gap-4 sm:gap-5 items-center shadow-2xs"
                        >
                            <img
                                src={item.imagen}
                                alt={item.nombre}
                                className="w-20 h-24 sm:w-24 sm:h-28 object-cover rounded-xl bg-[#E8D1A7]/30 shrink-0"
                            />

                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                    <Link
                                        to={`/prenda/${item.productoId}`}
                                        className="font-serif text-base sm:text-lg font-bold text-[#442D1C] hover:text-[#743014] line-clamp-1"
                                    >
                                        {item.nombre}
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => eliminarDelCarrito(item.idItem)}
                                        disabled={enviando}
                                        className="p-1.5 text-[#84592B] hover:text-[#743014] rounded-lg hover:bg-[#E8D1A7]/30 transition-colors cursor-pointer disabled:opacity-50"
                                        title="Eliminar prenda"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                <p className="text-xs text-[#84592B] mt-1">
                                    Talla: <strong className="text-[#442D1C]">{item.talla}</strong> · Color:{' '}
                                    <strong className="text-[#442D1C]">{item.color}</strong>
                                </p>

                                <div className="mt-4 flex items-center justify-between">
                                    <div className="inline-flex items-center bg-[#FAF5EC] border border-[#E8D1A7] rounded-lg">
                                        <button
                                            type="button"
                                            onClick={() => actualizarCantidadCarrito(item.idItem, item.cantidad - 1)}
                                            disabled={enviando}
                                            className="p-1.5 text-[#442D1C] hover:text-[#743014] cursor-pointer disabled:opacity-50"
                                            aria-label="Restar unidad"
                                        >
                                            <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="px-3 text-xs font-bold text-[#442D1C]">
                                            {item.cantidad}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => actualizarCantidadCarrito(item.idItem, item.cantidad + 1)}
                                            disabled={enviando}
                                            className="p-1.5 text-[#442D1C] hover:text-[#743014] cursor-pointer disabled:opacity-50"
                                            aria-label="Sumar unidad"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    <span className="font-bold text-sm sm:text-base text-[#743014]">
                                        Bs. {item.precio * item.cantidad}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="lg:col-span-5 bg-white/85 border border-[#E8D1A7] rounded-3xl p-6 sm:p-7 shadow-xs">
                    <h2 className="font-serif text-xl font-bold text-[#442D1C] pb-3 border-b border-[#E8D1A7]">
                        Datos de Entrega y Pago
                    </h2>

                    {error && (
                        <div className="mt-4 p-3 rounded-xl bg-[#743014]/10 border border-[#743014]/30 text-[#743014] flex items-center gap-2 text-xs font-medium">
                            <ShieldAlert className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleConfirmarPedido} className="mt-5 space-y-4" noValidate>
                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                Nombre del Destinatario
                            </label>
                            <div className="relative">
                                <User className="w-4 h-4 text-[#84592B] absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={clienteNombre}
                                    onChange={(e) => setClienteNombre(e.target.value)}
                                    disabled={enviando}
                                    placeholder="Nombre completo"
                                    className="w-full pl-9 pr-3 py-2 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                Correo Electrónico
                            </label>
                            <div className="relative">
                                <Mail className="w-4 h-4 text-[#84592B] absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="email"
                                    value={clienteEmail}
                                    onChange={(e) => setClienteEmail(e.target.value)}
                                    disabled={enviando}
                                    placeholder="correo@ejemplo.com"
                                    className="w-full pl-9 pr-3 py-2 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                Teléfono / WhatsApp de Contacto
                            </label>
                            <div className="relative">
                                <Phone className="w-4 h-4 text-[#84592B] absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="tel"
                                    value={telefono}
                                    onChange={(e) => setTelefono(e.target.value)}
                                    disabled={enviando}
                                    placeholder="Ej. 71234567"
                                    className="w-full pl-9 pr-3 py-2 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                Dirección de Envío
                            </label>
                            <div className="relative">
                                <MapPin className="w-4 h-4 text-[#84592B] absolute left-3 top-3" />
                                <textarea
                                    rows={2}
                                    value={direccion}
                                    onChange={(e) => setDireccion(e.target.value)}
                                    disabled={enviando}
                                    placeholder="Zona, calle/avenida, número de puerta o referencia"
                                    className="w-full pl-9 pr-3 py-2 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                Método de Pago
                            </label>
                            <div className="relative">
                                <CreditCard className="w-4 h-4 text-[#84592B] absolute left-3 top-1/2 -translate-y-1/2" />
                                <select
                                    value={metodoPago}
                                    onChange={(e) => setMetodoPago(e.target.value)}
                                    disabled={enviando}
                                    className="w-full pl-9 pr-3 py-2 bg-[#FAF5EC]/70 border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B] disabled:opacity-50"
                                >
                                    <option value="Transferencia QR">Transferencia QR Simple</option>
                                    <option value="Pago Contra Entrega">Pago Contra Entrega (Efectivo)</option>
                                    <option value="Recojo en Taller">Pago al Recoger en Taller CARDJ</option>
                                </select>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-[#E8D1A7] space-y-2 text-sm">
                            <div className="flex justify-between text-[#84592B]">
                                <span>Subtotal prendas:</span>
                                <span>Bs. {totalCarrito}</span>
                            </div>
                            <div className="flex justify-between text-[#84592B]">
                                <span>Envío local:</span>
                                <span className="text-[#6c6241] font-medium">Gratis</span>
                            </div>
                            <div className="flex justify-between text-base font-bold text-[#442D1C] pt-2 border-t border-[#E8D1A7]/60">
                                <span>Total a Pagar:</span>
                                <span className="text-lg text-[#743014]">Bs. {totalCarrito}</span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={enviando}
                            className="w-full py-3.5 px-4 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] font-semibold text-sm tracking-wide transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                        >
                            {enviando ? 'Registrando pedido...' : 'Confirmar Pedido'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}