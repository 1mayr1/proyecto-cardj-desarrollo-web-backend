import { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ModalVistaPreviaPDF from '../../components/ModalVistaPreviaPDF';
import {

    Search,
    FileText,
    Package,
    MapPin,
    Phone,
    Mail,
    X,
    Download,
} from 'lucide-react';

const ESTADOS_BACKEND = ['PENDIENTE', 'CONFIRMADO', 'ENVIADO', 'ENTREGADO', 'CANCELADO'];

function normalizarPedido(p) {
    const codigo = p.codigo || (p.id ? `ORD-${p.id}` : 'ORD-000');
    const clienteNombre =
        p.clienteNombre || p.usuario?.nombre || `Usuario #${p.usuario?.id ?? ''}`;
    const clienteEmail = p.clienteEmail || p.usuario?.email || 'Sin correo';
    const telefono = p.telefono || 'No registrado';
    const direccion = p.direccion || 'Entrega coordinada con taller CARDJ';
    const metodoPago = p.metodoPago || 'Por coordinar';
    const fecha =
        p.fecha ||
        (p.creadoEn ? new Date(p.creadoEn).toLocaleDateString('es-BO') : '—');
    const items = Array.isArray(p.items) && p.items.length > 0
        ? p.items
        : Array.isArray(p.detalles)
        ? p.detalles.map((d) => ({
            nombre: d.producto?.nombre || `Producto #${d.producto?.id ?? ''}`,
            cantidad: Number(d.cantidad ?? 1),
            precio: Number(d.precioUnitario ?? d.producto?.precio ?? 0),
            talla: d.talla || 'M',
            color: d.color || 'Estándar',
        }))
        : [];

    return {
        ...p,
        codigo,
        clienteNombre,
        clienteEmail,
        telefono,
        direccion,
        metodoPago,
        fecha,
        total: Number(p.total ?? 0),
        estado: p.estado || 'PENDIENTE',
        items,
    };
}

export default function GestionPedidos() {
    const { pedidos, refrescarPedidos, cambiarEstadoPedido } = useStore();

    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('TODOS');
    const [errorEstado, setErrorEstado] = useState('');
    const [pdfUrl, setPdfUrl] = useState(null);

    useEffect(() => {
        refrescarPedidos();
    }, [refrescarPedidos]);

    const pedidosNormalizados = (Array.isArray(pedidos) ? pedidos : []).map(normalizarPedido);

    const handleCambiarEstado = async (idPedido, nuevoEstado) => {
        setErrorEstado('');
        try {
            await cambiarEstadoPedido(idPedido, nuevoEstado);
        } catch (err) {
            setErrorEstado(
                err instanceof Error ? err.message : 'No se pudo actualizar el estado.'
            );
        }
    };

    const generarReportePDF = () => {
        const doc = new jsPDF();
        const fechaEmision = new Date().toLocaleString('es-BO');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(20);
        doc.setTextColor(68, 45, 28);
        doc.text('CARDJ — Taller & Diseño', 14, 20);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(132, 89, 43);
        doc.text('Reporte Oficial de Ventas y Control de Órdenes', 14, 26);
        doc.text(`Emitido el: ${fechaEmision}`, 14, 32);

        const totalIngresos = pedidosNormalizados.reduce((sum, p) => sum + p.total, 0);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(116, 48, 20);
        doc.text(
            `Total Recaudado: Bs. ${totalIngresos.toLocaleString('es-BO')} (${pedidosNormalizados.length} órdenes registradas)`,
            14,
            42,
        );

        const columnas = ['Código', 'Cliente', 'Contacto / Dirección', 'Método Pago', 'Estado', 'Total (Bs.)'];
        const filas = pedidosNormalizados.map((p) => [
            p.codigo,
            p.clienteNombre,
            `${p.telefono}\n${p.direccion}`,
            p.metodoPago,
            p.estado,
            `Bs. ${p.total}`,
        ]);

        autoTable(doc, {
            startY: 48,
            head: [columnas],
            body: filas,
            headStyles: {
                fillColor: [116, 48, 20],
                textColor: [250, 245, 236],
                fontStyle: 'bold',
                fontSize: 9,
            },
            bodyStyles: {
                fontSize: 8.5,
                textColor: [68, 45, 28],
            },
            alternateRowStyles: {
                fillColor: [250, 245, 236],
            },
            columnStyles: {
                0: { fontStyle: 'bold', cellWidth: 22 },
                1: { cellWidth: 32 },
                2: { cellWidth: 50 },
                3: { cellWidth: 28 },
                4: { cellWidth: 28 },
                5: { halign: 'right', fontStyle: 'bold', cellWidth: 22 },
            },
        });

        doc.setFontSize(8);
        doc.setTextColor(157, 145, 103);
        doc.text('CARDJ — Sistema de Gestión Comercial y Taller Artesanal', 14, doc.internal.pageSize.height - 10);

        const url = doc.output('bloburl');
        setPdfUrl(url);
    };

    const pedidosFiltrados = pedidosNormalizados.filter((ped) => {
        if (filtroEstado !== 'TODOS' && ped.estado !== filtroEstado) return false;

        if (busqueda.trim() !== '') {
            const q = busqueda.toLowerCase();
            const matchId = ped.codigo.toLowerCase().includes(q);
            const matchNombre = ped.clienteNombre.toLowerCase().includes(q);
            const matchEmail = ped.clienteEmail.toLowerCase().includes(q);
            if (!matchId && !matchNombre && !matchEmail) return false;
        }
        return true;
    });

    const estadosTabs = ['TODOS', ...ESTADOS_BACKEND];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9D9167]">
                        Operaciones y Logística
                    </span>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#442D1C] mt-1">
                        Control de Pedidos y Confección
                    </h1>
                </div>
                <button
                    type="button"
                    onClick={generarReportePDF}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] text-xs font-semibold uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
                >
                    <FileText className="w-4 h-4" />
                    <span>Ver Reporte PDF</span>
                </button>
            </div>

            {errorEstado && (
                <div className="p-3 rounded-xl bg-[#743014]/10 border border-[#743014]/30 text-[#743014] text-xs font-medium">
                    {errorEstado}
                </div>
            )}

            <div className="bg-white/80 border border-[#E8D1A7] rounded-2xl p-4 flex flex-col lg:flex-row items-center justify-between gap-4">
                <div className="relative w-full lg:w-80">
                    <Search className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por código, cliente o correo..."
                        className="w-full pl-10 pr-4 py-2 bg-[#FAF5EC] border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto justify-end">
                    {estadosTabs.map((est) => (
                        <button
                            key={est}
                            type="button"
                            onClick={() => setFiltroEstado(est)}
                            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                                filtroEstado === est
                                    ? 'bg-[#442D1C] text-[#FAF5EC]'
                                    : 'bg-[#FAF5EC] text-[#442D1C] border border-[#E8D1A7] hover:bg-[#E8D1A7]/40'
                            }`}
                        >
                            {est === 'TODOS' ? `Todos (${pedidosNormalizados.length})` : est}
                        </button>
                    ))}
                </div>
            </div>

            {pedidosFiltrados.length === 0 ? (
                <div className="bg-white/70 border border-[#E8D1A7] rounded-3xl p-12 text-center">
                    <Package className="w-12 h-12 text-[#84592B] mx-auto mb-3" />
                    <h3 className="font-serif text-lg font-bold text-[#442D1C]">
                        No hay pedidos en esta categoría
                    </h3>
                    <p className="text-xs text-[#84592B] mt-1">
                        Intenta cambiar los filtros o el término de búsqueda.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {pedidosFiltrados.map((pedido) => (
                        <article
                            key={pedido.id ?? pedido.codigo}
                            className="bg-white/85 border border-[#E8D1A7] rounded-3xl p-6 shadow-2xs space-y-5"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8D1A7]">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-mono text-base font-bold text-[#743014]">
                                            {pedido.codigo}
                                        </span>
                                        <span className="text-xs text-[#84592B]">
                                            Registrado el {pedido.fecha}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-[#84592B] uppercase">Estado:</span>
                                    <select
                                        value={pedido.estado}
                                        onChange={(e) => handleCambiarEstado(pedido.id, e.target.value)}
                                        className="px-3 py-1.5 rounded-xl bg-[#FAF5EC] border border-[#E8D1A7] text-xs font-bold text-[#442D1C] focus:outline-none focus:border-[#743014] cursor-pointer shadow-2xs"
                                    >
                                        {ESTADOS_BACKEND.map((op) => (
                                            <option key={op} value={op}>
                                                {op}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                <div className="p-3.5 rounded-2xl bg-[#FAF5EC] border border-[#E8D1A7]/70 space-y-1.5">
                                    <p className="font-bold uppercase tracking-wider text-[#84592B]">Cliente</p>
                                    <p className="font-semibold text-[#442D1C] text-sm">{pedido.clienteNombre}</p>
                                    <div className="flex items-center gap-2 text-[#84592B]">
                                        <Mail className="w-3.5 h-3.5 shrink-0" />
                                        <span className="truncate">{pedido.clienteEmail}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[#84592B]">
                                        <Phone className="w-3.5 h-3.5 shrink-0" />
                                        <span>{pedido.telefono}</span>
                                    </div>
                                </div>

                                <div className="p-3.5 rounded-2xl bg-[#FAF5EC] border border-[#E8D1A7]/70 space-y-1.5 md:col-span-2">
                                    <p className="font-bold uppercase tracking-wider text-[#84592B]">Detalles de Entrega</p>
                                    <div className="flex items-start gap-2 text-[#442D1C]">
                                        <MapPin className="w-4 h-4 text-[#84592B] shrink-0 mt-0.5" />
                                        <span>{pedido.direccion}</span>
                                    </div>
                                    <p className="text-[#84592B] pt-1">
                                        Método de Pago: <strong className="text-[#442D1C]">{pedido.metodoPago}</strong>
                                    </p>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#84592B] mb-2.5">
                                    Prendas Solicitadas ({pedido.items.reduce((s, i) => s + i.cantidad, 0)} items)
                                </p>
                                <div className="divide-y divide-[#E8D1A7]/60 bg-[#FAF5EC]/50 rounded-2xl px-4 py-1 border border-[#E8D1A7]/70">
                                    {pedido.items.map((item, idx) => (
                                        <div key={idx} className="py-2.5 flex items-center justify-between text-xs sm:text-sm">
                                            <div className="flex items-center gap-3">
                                                <span className="w-6 h-6 rounded-lg bg-[#E8D1A7] text-[#442D1C] font-bold text-xs flex items-center justify-center shrink-0">
                                                    {item.cantidad}
                                                </span>
                                                <div>
                                                    <p className="font-serif font-bold text-[#442D1C]">{item.nombre}</p>
                                                    <p className="text-xs text-[#84592B]">
                                                        Talla: <span className="font-medium text-[#442D1C]">{item.talla}</span> · Color: <span className="font-medium text-[#442D1C]">{item.color}</span>
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="font-bold text-[#743014]">
                                                Bs. {item.precio * item.cantidad}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-3 border-t border-[#E8D1A7] flex items-center justify-between">
                                <span className="text-xs text-[#84592B]">Estado actual sincronizado con servidor</span>
                                <div className="text-right">
                                    <span className="text-xs text-[#84592B] mr-2">Total Orden:</span>
                                    <span className="font-serif text-lg font-bold text-[#743014]">
                                        Bs. {pedido.total}
                                    </span>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
            {pdfUrl && (
                <div className="fixed inset-0 z-50 bg-[#442D1C]/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-[#FAF5EC] border border-[#E8D1A7] rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E8D1A7] bg-white/80">
                            <h3 className="font-serif text-lg font-bold text-[#442D1C]">
                                Reporte de Ventas y Órdenes CARDJ
                            </h3>
                            <div className="flex items-center gap-2">
                                <a
                                    href={pdfUrl}
                                    download={`Reporte_Ventas_CARDJ_${new Date().toISOString().slice(0, 10)}.pdf`}
                                    className="px-3.5 py-2 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                                >
                                    <Download className="w-4 h-4" />
                                    <span>Descargar</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={() => {
                                        URL.revokeObjectURL(pdfUrl);
                                        setPdfUrl(null);
                                    }}
                                    className="p-2 rounded-xl border border-[#E8D1A7] text-[#442D1C] hover:bg-[#E8D1A7]/40 transition-colors cursor-pointer"
                                    title="Cerrar vista previa"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <iframe
                            src={pdfUrl}
                            title="Vista previa PDF"
                            className="w-full flex-1 bg-white"
                        />
                    </div>
                </div>
            )}
        </div>

    );

}