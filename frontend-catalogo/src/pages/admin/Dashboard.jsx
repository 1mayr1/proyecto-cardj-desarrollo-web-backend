import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from 'recharts';
import {
    TrendingUp,
    ShoppingBag,
    Shirt,
    Users,
    AlertTriangle,
    ArrowRight,
    Clock,
} from 'lucide-react';

function normalizarPedidoDashboard(ped) {
    const items =
        Array.isArray(ped.items) && ped.items.length > 0
            ? ped.items
            : Array.isArray(ped.detalles)
            ? ped.detalles.map((d) => ({
                productoId: Number(d.producto?.id ?? d.productoId ?? 0),
                nombre: d.producto?.nombre || `Producto #${d.producto?.id ?? ''}`,
                cantidad: Number(d.cantidad ?? 1),
                precio: Number(d.precioUnitario ?? d.producto?.precio ?? 0),
            }))
            : [];

    return {
        ...ped,
        codigo: ped.codigo || (ped.id ? `ORD-${ped.id}` : 'ORD-000'),
        clienteNombre:
            ped.clienteNombre ||
            ped.usuario?.nombre ||
            `Cliente #${ped.usuario?.id ?? ''}`,
        total: Number(ped.total ?? 0),
        estado: ped.estado || 'PENDIENTE',
        items,
    };
}

export default function Dashboard() {
    const { productos, pedidos, refrescarProductos, refrescarPedidos } = useStore();
    const { usuarioActual } = useAuth();

    const [totalClientes, setTotalClientes] = useState(0);

    useEffect(() => {
        refrescarProductos(true);
        refrescarPedidos();
    }, [refrescarProductos, refrescarPedidos]);

    useEffect(() => {
        let activo = true;

        async function cargarClientes() {
            try {
                const data = await apiRequest('/usuarios');
                if (!activo) return;
                if (Array.isArray(data)) {
                    const clientes = data.filter(
                        (u) => !u.rol || String(u.rol).toUpperCase() === 'CLIENTE'
                    );
                    setTotalClientes(clientes.length);
                }
            } catch {
                if (activo && usuarioActual?.rol === 'CLIENTE') {
                    setTotalClientes(1);
                }
            }
        }

        cargarClientes();
        return () => {
            activo = false;
        };
    }, [usuarioActual]);

    const pedidosNormalizados = (Array.isArray(pedidos) ? pedidos : []).map(
        normalizarPedidoDashboard
    );

    // CÁLCULO DE INDICADORES (KPIs)
    const ingresosTotales = pedidosNormalizados.reduce(
        (acum, ped) => acum + ped.total,
        0
    );
    const pedidosActivos = pedidosNormalizados.filter(
        (p) => !['ENTREGADO', 'Entregado', 'CANCELADO', 'Cancelado'].includes(p.estado)
    ).length;
    const prendasActivas = productos.filter((p) => p.activo).length;

    const categorias = ['Mujeres', 'Hombres', 'Ropa Deportiva'];

    const datosPorCategoria = categorias.map((cat) => {
        const prendasDeCategoria = productos.filter((p) => p.categoria === cat);
        const stockTotal = prendasDeCategoria.reduce(
            (sum, p) => sum + Number(p.stock ?? 0),
            0
        );

        let ventasCategoria = 0;
        pedidosNormalizados.forEach((pedido) => {
            pedido.items.forEach((item) => {
                const prodOriginal = productos.find(
                    (p) => Number(p.id) === Number(item.productoId)
                );
                if (prodOriginal && prodOriginal.categoria === cat) {
                    ventasCategoria += Number(item.precio ?? 0) * Number(item.cantidad ?? 1);
                }
            });
        });

        return {
            categoria: cat,
            Ingresos: ventasCategoria,
            Stock: stockTotal,
        };
    });

    // DATOS PARA GRÁFICO CIRCULAR (Estado de Pedidos)
    const estadosPosibles = [
        { claves: ['PENDIENTE', 'Pendiente'], label: 'Pendiente', color: '#E8D1A7' },
        { claves: ['CONFIRMADO', 'En Confección'], label: 'En Confección', color: '#84592B' },
        { claves: ['ENVIADO', 'Enviado'], label: 'Enviado', color: '#743014' },
        { claves: ['ENTREGADO', 'Entregado'], label: 'Entregado', color: '#9D9167' },
    ];

    const datosEstadosPedidos = estadosPosibles
        .map((est) => ({
            name: est.label,
            value: pedidosNormalizados.filter((p) => est.claves.includes(p.estado)).length,
            color: est.color,
        }))
        .filter((item) => item.value > 0);

    const prendasStockBajo = productos.filter(
        (p) => p.activo && Number(p.stock ?? 0) <= 10
    );

    const pedidosRecientes = pedidosNormalizados.slice(0, 4);

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9D9167]">
                        Resumen Ejecutivo
                    </span>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#442D1C] mt-1">
                        Panel de Control CARDJ
                    </h1>
                </div>

                <div className="flex gap-3">
                    <Link
                        to="/admin/productos"
                        className="px-4 py-2.5 rounded-xl bg-[#FAF5EC] border border-[#E8D1A7] hover:bg-[#E8D1A7]/40 text-xs font-semibold text-[#442D1C] transition-colors"
                    >
                        Gestionar Catálogo
                    </Link>
                    <Link
                        to="/admin/pedidos"
                        className="px-4 py-2.5 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] text-xs font-semibold transition-colors shadow-xs"
                    >
                        Ver Todos los Pedidos
                    </Link>
                </div>
            </div>

            {/* TARJETAS DE KPIs */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <div className="bg-white/85 border border-[#E8D1A7] rounded-2xl p-5 shadow-2xs flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#84592B]">
                            Ingresos Totales
                        </p>
                        <p className="font-serif text-2xl font-bold text-[#442D1C] mt-1">
                            Bs. {ingresosTotales.toLocaleString('es-BO')}
                        </p>
                        <span className="text-[11px] text-[#6c6241] font-medium">
                            En {pedidosNormalizados.length} órdenes registradas
                        </span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-[#9D9167]/20 text-[#6c6241] flex items-center justify-center shrink-0">
                        <TrendingUp className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white/85 border border-[#E8D1A7] rounded-2xl p-5 shadow-2xs flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#84592B]">
                            Pedidos en Curso
                        </p>
                        <p className="font-serif text-2xl font-bold text-[#743014] mt-1">
                            {pedidosActivos}
                        </p>
                        <span className="text-[11px] text-[#84592B]">
                            Pendientes o en preparación
                        </span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-[#743014]/15 text-[#743014] flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white/85 border border-[#E8D1A7] rounded-2xl p-5 shadow-2xs flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#84592B]">
                            Prendas Activas
                        </p>
                        <p className="font-serif text-2xl font-bold text-[#442D1C] mt-1">
                            {prendasActivas}{' '}
                            <span className="text-xs font-normal text-[#84592B]">
                                / {productos.length}
                            </span>
                        </p>
                        <span className="text-[11px] text-[#84592B]">
                            Visibles en tienda online
                        </span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-[#E8D1A7]/60 text-[#84592B] flex items-center justify-center shrink-0">
                        <Shirt className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white/85 border border-[#E8D1A7] rounded-2xl p-5 shadow-2xs flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#84592B]">
                            Clientes Registrados
                        </p>
                        <p className="font-serif text-2xl font-bold text-[#442D1C] mt-1">
                            {totalClientes}
                        </p>
                        <span className="text-[11px] text-[#84592B]">
                            Cuentas activas en plataforma
                        </span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-[#442D1C]/10 text-[#442D1C] flex items-center justify-center shrink-0">
                        <Users className="w-6 h-6" />
                    </div>
                </div>
            </section>

            {/* GRÁFICOS ESTADÍSTICOS */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white/85 border border-[#E8D1A7] rounded-3xl p-6 shadow-2xs">
                    <div className="mb-5">
                        <h2 className="font-serif text-lg font-bold text-[#442D1C]">
                            Rendimiento por Colección
                        </h2>
                        <p className="text-xs text-[#84592B]">
                            Comparativa de ingresos generados (Bs.) y unidades en inventario por categoría
                        </p>
                    </div>

                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={datosPorCategoria}
                                margin={{ top: 10, right: 15, left: 0, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#E8D1A7" vertical={false} />
                                <XAxis
                                    dataKey="categoria"
                                    tick={{ fill: '#442D1C', fontSize: 12 }}
                                    axisLine={{ stroke: '#E8D1A7' }}
                                />
                                <YAxis
                                    tick={{ fill: '#84592B', fontSize: 12 }}
                                    axisLine={{ stroke: '#E8D1A7' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#FAF5EC',
                                        borderColor: '#E8D1A7',
                                        borderRadius: '12px',
                                        color: '#442D1C',
                                        fontSize: '12px',
                                    }}
                                />
                                <Legend wrapperStyle={{ fontSize: '12px' }} />
                                <Bar
                                    dataKey="Ingresos"
                                    name="Ventas (Bs.)"
                                    fill="#743014"
                                    radius={[6, 6, 0, 0]}
                                />
                                <Bar
                                    dataKey="Stock"
                                    name="Unidades en Stock"
                                    fill="#9D9167"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="lg:col-span-5 bg-white/85 border border-[#E8D1A7] rounded-3xl p-6 shadow-2xs flex flex-col justify-between">
                    <div>
                        <h2 className="font-serif text-lg font-bold text-[#442D1C]">
                            Estado de Órdenes
                        </h2>
                        <p className="text-xs text-[#84592B]">
                            Distribución actual de pedidos según fase de atención
                        </p>
                    </div>

                    {datosEstadosPedidos.length === 0 ? (
                        <div className="h-64 flex items-center justify-center text-xs text-[#84592B]">
                            Aún no hay pedidos registrados para graficar.
                        </div>
                    ) : (
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={datosEstadosPedidos}
                                        cx="50%"
                                        cy="45%"
                                        innerRadius={55}
                                        outerRadius={85}
                                        paddingAngle={4}
                                        dataKey="value"
                                    >
                                        {datosEstadosPedidos.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.color}
                                                stroke="#FAF5EC"
                                                strokeWidth={2}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#FAF5EC',
                                            borderColor: '#E8D1A7',
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                        }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </section>

            {/* ÚLTIMOS PEDIDOS Y ALERTAS DE STOCK */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white/85 border border-[#E8D1A7] rounded-3xl p-6 shadow-2xs">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-serif text-lg font-bold text-[#442D1C]">
                            Actividad Reciente de Pedidos
                        </h2>
                        <Link
                            to="/admin/pedidos"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#743014] hover:underline"
                        >
                            <span>Ver todos</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-[#E8D1A7] text-[#84592B] uppercase tracking-wider">
                                    <th className="py-2.5 px-2">Orden</th>
                                    <th className="py-2.5 px-2">Cliente</th>
                                    <th className="py-2.5 px-2">Estado</th>
                                    <th className="py-2.5 px-2 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E8D1A7]/50">
                                {pedidosRecientes.map((ped) => (
                                    <tr key={ped.id ?? ped.codigo} className="hover:bg-[#FAF5EC]/70">
                                        <td className="py-3 px-2 font-mono font-bold text-[#743014]">
                                            {ped.codigo}
                                        </td>
                                        <td className="py-3 px-2 font-medium text-[#442D1C]">
                                            {ped.clienteNombre}
                                        </td>
                                        <td className="py-3 px-2">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8D1A7]/50 text-[#442D1C] font-semibold">
                                                <Clock className="w-3 h-3 text-[#84592B]" />
                                                {ped.estado}
                                            </span>
                                        </td>
                                        <td className="py-3 px-2 text-right font-bold text-[#442D1C]">
                                            Bs. {ped.total}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="lg:col-span-5 bg-white/85 border border-[#E8D1A7] rounded-3xl p-6 shadow-2xs">
                    <div className="flex items-center gap-2 mb-4">
                        <AlertTriangle className="w-5 h-5 text-[#743014]" />
                        <h2 className="font-serif text-lg font-bold text-[#442D1C]">
                            Control de Inventario Bajo
                        </h2>
                    </div>

                    {prendasStockBajo.length === 0 ? (
                        <p className="text-xs text-[#84592B] py-6 text-center">
                            Todas las prendas activas cuentan con stock saludable (más de 10 unidades).
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {prendasStockBajo.map((prod) => (
                                <div
                                    key={prod.id}
                                    className="flex items-center justify-between p-3 rounded-xl bg-[#FAF5EC] border border-[#E8D1A7]"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <img
                                            src={prod.imagen}
                                            alt={prod.nombre}
                                            className="w-10 h-10 rounded-lg object-cover shrink-0"
                                        />
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-[#442D1C] truncate">
                                                {prod.nombre}
                                            </p>
                                            <p className="text-[11px] text-[#84592B]">{prod.categoria}</p>
                                        </div>
                                    </div>
                                    <span className="px-2.5 py-1 rounded-lg bg-[#743014]/15 text-[#743014] text-xs font-bold shrink-0">
                                        {prod.stock} unid.
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}