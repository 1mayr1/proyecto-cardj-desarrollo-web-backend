import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import {
    User,
    Mail,
    Phone,
    Package,
    Clock,
    CheckCircle2,
    Truck,
    Scissors,
    ShoppingBag,
    LogOut,
    XCircle,
} from 'lucide-react';

function normalizarPedidoCliente(ped) {
    const items =
        Array.isArray(ped.items) && ped.items.length > 0
            ? ped.items
            : Array.isArray(ped.detalles)
            ? ped.detalles.map((d) => ({
                nombre: d.producto?.nombre || `Producto #${d.producto?.id ?? ''}`,
                cantidad: Number(d.cantidad ?? 1),
                precio: Number(d.precioUnitario ?? d.producto?.precio ?? 0),
                talla: d.talla || 'M',
                color: d.color || 'Estándar',
            }))
            : [];

    return {
        ...ped,
        codigo: ped.codigo || (ped.id ? `ORD-${ped.id}` : 'ORD-000'),
        clienteEmail: ped.clienteEmail || ped.usuario?.email || '',
        usuarioId: ped.usuario?.id ?? ped.usuarioId ?? null,
        fecha:
            ped.fecha ||
            (ped.creadoEn
                ? new Date(ped.creadoEn).toLocaleDateString('es-BO')
                : '—'),
        direccion: ped.direccion || 'Entrega coordinada con taller CARDJ',
        metodoPago: ped.metodoPago || 'Por coordinar',
        total: Number(ped.total ?? 0),
        estado: ped.estado || 'PENDIENTE',
        items,
    };
}

export default function PerfilCliente() {
    const { usuarioActual, logout } = useAuth();
    const { pedidos, refrescarPedidos } = useStore();

    useEffect(() => {
        if (usuarioActual) {
            refrescarPedidos();
        }
    }, [usuarioActual, refrescarPedidos]);

    if (!usuarioActual) {
        return <Navigate to="/login" replace />;
    }

    const pedidosNormalizados = (Array.isArray(pedidos) ? pedidos : []).map(
        normalizarPedidoCliente
    );

    const misPedidos = pedidosNormalizados.filter((p) => {
        const coincideEmail =
            p.clienteEmail &&
            usuarioActual.email &&
            p.clienteEmail.toLowerCase() === usuarioActual.email.toLowerCase();
        const coincideId =
            p.usuarioId !== null &&
            usuarioActual.id !== undefined &&
            Number(p.usuarioId) === Number(usuarioActual.id);
        return coincideEmail || coincideId;
    });

    const obtenerBadgeEstado = (estado) => {
        const normalizado = String(estado || '').toUpperCase();
        switch (normalizado) {
            case 'PENDIENTE':
                return {
                    etiqueta: 'Pendiente',
                    clases: 'bg-[#E8D1A7]/70 text-[#442D1C] border-[#84592B]/30',
                    icono: <Clock className="w-3.5 h-3.5" />,
                };
            case 'CONFIRMADO':
            case 'EN CONFECCIÓN':
            case 'EN CONFECCION':
                return {
                    etiqueta: estado === 'CONFIRMADO' ? 'Confirmado / En Confección' : estado,
                    clases: 'bg-[#84592B]/15 text-[#84592B] border-[#84592B]/30',
                    icono: <Scissors className="w-3.5 h-3.5" />,
                };
            case 'ENVIADO':
                return {
                    etiqueta: 'Enviado',
                    clases: 'bg-[#743014]/15 text-[#743014] border-[#743014]/30',
                    icono: <Truck className="w-3.5 h-3.5" />,
                };
            case 'ENTREGADO':
                return {
                    etiqueta: 'Entregado',
                    clases: 'bg-[#9D9167]/25 text-[#442D1C] border-[#9D9167]',
                    icono: <CheckCircle2 className="w-3.5 h-3.5 text-[#6c6241]" />,
                };
            case 'CANCELADO':
                return {
                    etiqueta: 'Cancelado',
                    clases: 'bg-[#743014]/15 text-[#743014] border-[#743014]/30',
                    icono: <XCircle className="w-3.5 h-3.5" />,
                };
            default:
                return {
                    etiqueta: estado || 'Pendiente',
                    clases: 'bg-[#E8D1A7] text-[#442D1C]',
                    icono: <Package className="w-3.5 h-3.5" />,
                };
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9D9167]">
                    Área Personal
                </span>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#442D1C] mt-1">
                    Mi Perfil y Pedidos
                </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <aside className="lg:col-span-4 bg-white/85 border border-[#E8D1A7] rounded-3xl p-6 shadow-2xs space-y-6">
                    <div className="flex items-center gap-4 pb-5 border-b border-[#E8D1A7]">
                        <div className="w-14 h-14 rounded-full bg-[#743014] text-[#FAF5EC] font-serif text-xl font-bold flex items-center justify-center uppercase shrink-0">
                            {(usuarioActual.nombre || 'U').charAt(0)}
                        </div>
                        <div className="min-w-0">
                            <h2 className="font-serif text-lg font-bold text-[#442D1C] truncate">
                                {usuarioActual.nombre}
                            </h2>
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#9D9167]/20 text-[#442D1C] text-[10px] font-bold uppercase tracking-wider mt-1">
                                {usuarioActual.rol}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-3.5 text-sm">
                        <div className="flex items-center gap-3 text-[#442D1C]">
                            <User className="w-4 h-4 text-[#84592B] shrink-0" />
                            <span className="truncate">{usuarioActual.nombre}</span>
                        </div>
                        <div className="flex items-center gap-3 text-[#442D1C]">
                            <Mail className="w-4 h-4 text-[#84592B] shrink-0" />
                            <span className="truncate">{usuarioActual.email}</span>
                        </div>
                        <div className="flex items-center gap-3 text-[#442D1C]">
                            <Phone className="w-4 h-4 text-[#84592B] shrink-0" />
                            <span>{usuarioActual.telefono || 'No registrado'}</span>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-[#E8D1A7] space-y-2.5">
                        {usuarioActual.rol === 'ADMIN' && (
                            <Link
                                to="/admin/dashboard"
                                className="w-full py-2.5 px-4 rounded-xl bg-[#442D1C] text-[#FAF5EC] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#743014] transition-colors"
                            >
                                Ir al Panel Administrativo
                            </Link>
                        )}

                        <button
                            type="button"
                            onClick={logout}
                            className="w-full py-2.5 px-4 rounded-xl border border-[#743014]/30 text-[#743014] hover:bg-[#743014]/10 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Cerrar Sesión</span>
                        </button>
                    </div>
                </aside>

                <section className="lg:col-span-8 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-serif text-xl font-bold text-[#442D1C]">
                            Historial de Compras ({misPedidos.length})
                        </h2>
                    </div>

                    {misPedidos.length === 0 ? (
                        <div className="bg-white/70 border border-[#E8D1A7] rounded-3xl p-10 text-center">
                            <div className="w-14 h-14 rounded-full bg-[#E8D1A7]/40 text-[#84592B] flex items-center justify-center mx-auto mb-3">
                                <ShoppingBag className="w-7 h-7" />
                            </div>
                            <h3 className="font-serif text-lg font-bold text-[#442D1C]">
                                Aún no tienes pedidos registrados
                            </h3>
                            <p className="text-xs text-[#84592B] mt-1 max-w-sm mx-auto">
                                Cuando realices una compra en nuestra tienda, aquí podrás hacer seguimiento paso a paso de tu entrega.
                            </p>
                            <Link
                                to="/"
                                className="inline-block mt-5 px-6 py-2.5 rounded-xl bg-[#743014] text-[#FAF5EC] text-xs font-semibold uppercase tracking-wider"
                            >
                                Explorar Catálogo
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {misPedidos.map((pedido) => {
                                const badge = obtenerBadgeEstado(pedido.estado);
                                return (
                                    <article
                                        key={pedido.id ?? pedido.codigo}
                                        className="bg-white/85 border border-[#E8D1A7] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E8D1A7]/70">
                                            <div>
                                                <span className="font-mono text-sm font-bold text-[#743014]">
                                                    {pedido.codigo}
                                                </span>
                                                <span className="text-xs text-[#84592B] ml-3">
                                                    Fecha: {pedido.fecha}
                                                </span>
                                            </div>

                                            <span
                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.clases}`}
                                            >
                                                {badge.icono}
                                                <span>{badge.etiqueta}</span>
                                            </span>
                                        </div>

                                        <div className="space-y-2">
                                            {pedido.items.map((item, idx) => (
                                                <div
                                                    key={idx}
                                                    className="flex items-center justify-between text-xs sm:text-sm py-1"
                                                >
                                                    <div className="text-[#442D1C]">
                                                        <span className="font-bold">{item.cantidad}x</span> {item.nombre}{' '}
                                                        <span className="text-[#84592B]">
                                                            (Talla {item.talla} · {item.color})
                                                        </span>
                                                    </div>
                                                    <span className="font-semibold text-[#442D1C]">
                                                        Bs. {item.precio * item.cantidad}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="pt-3 border-t border-[#E8D1A7]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#84592B]">
                                            <span>
                                                <strong>Entrega en:</strong> {pedido.direccion} ({pedido.metodoPago})
                                            </span>
                                            <span className="text-sm font-bold text-[#743014]">
                                                Total: Bs. {pedido.total}
                                            </span>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}