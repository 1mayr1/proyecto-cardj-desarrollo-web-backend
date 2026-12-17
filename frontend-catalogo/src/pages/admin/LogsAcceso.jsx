import { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
    Search,
    FileText,
    LogIn,
    LogOut,
    Monitor,
    Calendar,
    X,
    Download,
} from 'lucide-react';

function normalizarLog(log) {
    return {
        id: log.id,
        email: log.emailUsuario || log.email || 'usuario@cardj.com',        
        evento: log.evento || log.tipoEvento || 'INGRESO',
        ip: log.ip || log.direccionIp || '—',
        navegador: log.browser || log.navegador || 'Navegador Web',
        fechaHora:
            log.fechaHora ||
            (log.creadoEn
                ? new Date(log.creadoEn).toLocaleString('es-BO')
                : '—'),
    };
}

export default function LogsAcceso() {
    const [logsAcceso, setLogsAcceso] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [filtroTipo, setFiltroTipo] = useState('TODOS');
    const [pdfUrl, setPdfUrl] = useState(null);

    useEffect(() => {
        let activo = true;

        async function cargarLogs() {
            setCargando(true);
            try {
                const data = await apiRequest('/logs-acceso');
                if (!activo) return;
                const lista = Array.isArray(data) ? data.map(normalizarLog) : [];
                setLogsAcceso(lista);
            } catch {
                if (activo) setLogsAcceso([]);
            } finally {
                if (activo) setCargando(false);
            }
        }

        cargarLogs();
        return () => {
            activo = false;
        };
    }, []);

    const exportarLogsPDF = () => {
        const doc = new jsPDF();
        const fechaEmision = new Date().toLocaleString('es-BO');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(20);
        doc.setTextColor(68, 45, 28);
        doc.text('CARDJ — Auditoría de Seguridad', 14, 20);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(132, 89, 43);
        doc.text('Registro de Accesos y Trazabilidad de Sesiones', 14, 26);
        doc.text(`Emitido el: ${fechaEmision} | Total registros: ${logsAcceso.length}`, 14, 32);

        const columnas = ['ID', 'Usuario', 'Evento', 'Dirección IP', 'Navegador / Dispositivo', 'Fecha y Hora'];
        const filas = logsAcceso.map((log) => [
            log.id,
            log.email,
            log.evento,
            log.ip,
            log.navegador,
            log.fechaHora,
        ]);

        autoTable(doc, {
            startY: 40,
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
                0: { cellWidth: 16 },
                1: { cellWidth: 42 },
                2: { cellWidth: 24, fontStyle: 'bold' },
                3: { cellWidth: 26 },
                4: { cellWidth: 42 },
                5: { cellWidth: 36 },
            },
        });

        doc.setFontSize(8);
        doc.setTextColor(157, 145, 103);
        doc.text('CARDJ — Módulo de Seguridad y Logs de Acceso', 14, doc.internal.pageSize.height - 10);

        const url = doc.output('bloburl');
        setPdfUrl(url);
    };

    const logsFiltrados = logsAcceso.filter((log) => {
        if (filtroTipo !== 'TODOS' && log.evento !== filtroTipo) return false;

        if (busqueda.trim() !== '') {
            const q = busqueda.toLowerCase();
            const matchEmail = (log.email || '').toLowerCase().includes(q);
            const matchIp = (log.ip || '').toLowerCase().includes(q);
            const matchNav = (log.navegador || '').toLowerCase().includes(q);
            if (!matchEmail && !matchIp && !matchNav) return false;
        }

        return true;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9D9167]">
                        Seguridad y Trazabilidad
                    </span>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#442D1C] mt-1">
                        Auditoría y Logs de Acceso
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={exportarLogsPDF}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] text-xs font-semibold uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
                >
                    <FileText className="w-4 h-4" />
                    <span>Ver Auditoría PDF</span>
                </button>
            </div>

            <div className="bg-white/80 border border-[#E8D1A7] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por correo, IP o navegador..."
                        className="w-full pl-10 pr-4 py-2 bg-[#FAF5EC] border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                    />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    {[
                        { id: 'TODOS', label: `Todos (${logsAcceso.length})` },
                        { id: 'INGRESO', label: 'Ingresos' },
                        { id: 'SALIDA', label: 'Salidas' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setFiltroTipo(tab.id)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                                filtroTipo === tab.id
                                    ? 'bg-[#442D1C] text-[#FAF5EC]'
                                    : 'bg-[#FAF5EC] text-[#442D1C] border border-[#E8D1A7] hover:bg-[#E8D1A7]/40'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white/85 border border-[#E8D1A7] rounded-3xl overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                            <tr className="bg-[#E8D1A7]/40 border-b border-[#E8D1A7] text-[#442D1C] text-xs uppercase tracking-wider">
                                <th className="py-3.5 px-4">Evento</th>
                                <th className="py-3.5 px-4">Usuario (Correo)</th>
                                <th className="py-3.5 px-4">Dirección IP</th>
                                <th className="py-3.5 px-4">Navegador / Dispositivo</th>
                                <th className="py-3.5 px-4 text-right">Fecha y Hora</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8D1A7]/60">
                            {cargando ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center text-xs text-[#84592B]">
                                        Cargando registros de auditoría...
                                    </td>
                                </tr>
                            ) : logsFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center text-xs text-[#84592B]">
                                        No se encontraron registros de auditoría con los filtros seleccionados.
                                    </td>
                                </tr>
                            ) : (
                                logsFiltrados.map((log) => {
                                    const esIngreso = log.evento === 'INGRESO';
                                    return (
                                        <tr key={log.id} className="hover:bg-[#FAF5EC]/70 transition-colors">
                                            <td className="py-3.5 px-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                                                        esIngreso
                                                            ? 'bg-[#9D9167]/20 text-[#442D1C] border-[#9D9167]'
                                                            : 'bg-[#743014]/15 text-[#743014] border-[#743014]/30'
                                                    }`}
                                                >
                                                    {esIngreso ? <LogIn className="w-3.5 h-3.5" /> : <LogOut className="w-3.5 h-3.5" />}
                                                    <span>{log.evento}</span>
                                                </span>
                                            </td>

                                            <td className="py-3.5 px-4 font-medium text-[#442D1C]">
                                                {log.email}
                                            </td>

                                            <td className="py-3.5 px-4 font-mono text-xs text-[#84592B]">
                                                {log.ip}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-2 text-xs text-[#442D1C]">
                                                    <Monitor className="w-3.5 h-3.5 text-[#84592B] shrink-0" />
                                                    <span className="truncate max-w-[240px]">{log.navegador}</span>
                                                </div>
                                            </td>

                                            <td className="py-3.5 px-4 text-right">
                                                <div className="inline-flex items-center gap-1.5 text-xs text-[#84592B]">
                                                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                                                    <span>{log.fechaHora}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {pdfUrl && (
                <div className="fixed inset-0 z-50 bg-[#442D1C]/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-[#FAF5EC] border border-[#E8D1A7] rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E8D1A7] bg-white/80">
                            <h3 className="font-serif text-lg font-bold text-[#442D1C]">
                                Auditoría de Seguridad y Logs CARDJ
                            </h3>
                            <div className="flex items-center gap-2">
                                <a
                                    href={pdfUrl}
                                    download={`Auditoria_Logs_CARDJ_${new Date().toISOString().slice(0, 10)}.pdf`}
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
                            title="Vista previa PDF Auditoría"
                            className="w-full flex-1 bg-white"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
    