import { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import {
    Plus,
    Search,
    Pencil,
    Power,
    X,
    Upload,
    Image as ImageIcon,
    ShieldAlert,
    CheckCircle2,
    Sparkles,
} from 'lucide-react';

const TALLAS_DISPONIBLES = ['S', 'M', 'L', 'XL'];

const FORMULARIO_INICIAL = {
    nombre: '',
    categoria: 'Mujeres',
    esNovedad: false,
    precio: '',
    stock: '',
    tela: '',
    descripcion: '',
    imagen: '',
    tallas: ['S', 'M', 'L'],
    coloresTexto: 'Toasted Caramel, Olive Harvest',
};

export default function GestionProductos() {
    const {
        productos,
        refrescarProductos,
        crearProducto,
        editarProducto,
        alternarEstadoProducto,
    } = useStore();

    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('TODOS');

    const [modalAbierto, setModalAbierto] = useState(false);
    const [modoEdicion, setModoEdicion] = useState(false);
    const [idEditando, setIdEditando] = useState(null);
    const [guardando, setGuardando] = useState(false);

    const [form, setForm] = useState(FORMULARIO_INICIAL);
    const [errorForm, setErrorForm] = useState('');
    const [notificacion, setNotificacion] = useState('');

    useEffect(() => {
        refrescarProductos(true);
    }, [refrescarProductos]);

    const lanzarNotificacion = (texto) => {
        setNotificacion(texto);
        setTimeout(() => setNotificacion(''), 3000);
    };

    const abrirModalCrear = () => {
        setModoEdicion(false);
        setIdEditando(null);
        setForm(FORMULARIO_INICIAL);
        setErrorForm('');
        setModalAbierto(true);
    };

    const abrirModalEditar = (prenda) => {
        setModoEdicion(true);
        setIdEditando(prenda.id);
        setForm({
            nombre: prenda.nombre || '',
            categoria: prenda.categoria || 'Mujeres',
            esNovedad: prenda.esNovedad || false,
            precio: String(prenda.precio ?? ''),
            stock: String(prenda.stock ?? ''),
            tela: prenda.tela || prenda.descripcion || '',
            descripcion: prenda.descripcion || '',
            imagen: prenda.imagenUrl || prenda.imagen || '',
            tallas: prenda.tallas || ['M'],
            coloresTexto: (prenda.colores || []).join(', '),
        });
        setErrorForm('');
        setModalAbierto(true);
    };

    const toggleTalla = (talla) => {
        setForm((prev) => {
            const existe = prev.tallas.includes(talla);
            const nuevasTallas = existe
                ? prev.tallas.filter((t) => t !== talla)
                : [...prev.tallas, talla];
            return { ...prev, tallas: nuevasTallas };
        });
    };

    const handleSubirArchivoImagen = (e) => {
        const archivo = e.target.files?.[0];
        if (!archivo) return;

        if (!archivo.type.startsWith('image/')) {
            setErrorForm('Por favor, selecciona un archivo de imagen válido (JPG, PNG, WEBP).');
            return;
        }

        const lector = new FileReader();
        lector.onloadend = () => {
            setForm((prev) => ({ ...prev, imagen: lector.result }));
            setErrorForm('');
        };
        lector.readAsDataURL(archivo);
    };

    const handleGuardar = async (e) => {
        e.preventDefault();
        if (guardando) return;
        setErrorForm('');

        if (!form.nombre.trim() || !form.tela.trim() || !form.descripcion.trim()) {
            setErrorForm('El nombre, material/tela y descripción son obligatorios.');
            return;
        }

        const precioNum = Number(form.precio);
        const stockNum = Number(form.stock);

        if (isNaN(precioNum) || precioNum <= 0) {
            setErrorForm('Ingresa un precio válido mayor a 0.');
            return;
        }

        if (isNaN(stockNum) || stockNum < 0) {
            setErrorForm('El stock no puede ser negativo.');
            return;
        }

        if (form.tallas.length === 0) {
            setErrorForm('Selecciona al menos una talla disponible.');
            return;
        }

        const listaColores = form.coloresTexto
            .split(',')
            .map((c) => c.trim())
            .filter((c) => c !== '');

        if (listaColores.length === 0) {
            setErrorForm('Ingresa al menos un color disponible.');
            return;
        }

        if (!form.imagen.trim()) {
            setErrorForm('Agrega una URL de imagen o sube una fotografía desde tu dispositivo.');
            return;
        }

        const datosPrenda = {
            nombre: form.nombre.trim(),
            categoria: form.categoria,
            esNovedad: form.esNovedad,
            precio: precioNum,
            stock: stockNum,
            tela: form.tela.trim(),
            descripcion: form.descripcion.trim(),
            imagenUrl: form.imagen.trim(),
            imagen: form.imagen.trim(),
            tallas: form.tallas,
            colores: listaColores,
        };

        setGuardando(true);
        try {
            if (modoEdicion && idEditando) {
                await editarProducto(idEditando, datosPrenda);
                lanzarNotificacion('Prenda actualizada correctamente en el servidor.');
            } else {
                await crearProducto(datosPrenda);
                lanzarNotificacion('Nueva prenda agregada al catálogo CARDJ.');
            }
            await refrescarProductos(true);
            setModalAbierto(false);
        } catch (err) {
            setErrorForm(
                err instanceof Error ? err.message : 'No se pudo guardar la prenda.'
            );
        } finally {
            setGuardando(false);
        }
    };

    const handleToggleEstado = async (prenda) => {
        try {
            await alternarEstadoProducto(prenda.id);
            await refrescarProductos(true);
            lanzarNotificacion(
                prenda.activo
                    ? `"${prenda.nombre}" fue desactivada y ocultada de la tienda.`
                    : `"${prenda.nombre}" fue actualizada en el catálogo.`
            );
        } catch (err) {
            setErrorForm(
                err instanceof Error ? err.message : 'No se pudo cambiar el estado de la prenda.'
            );
        }
    };

    const productosFiltrados = productos.filter((prod) => {
        if (filtroEstado === 'ACTIVOS' && !prod.activo) return false;
        if (filtroEstado === 'INACTIVOS' && prod.activo) return false;

        if (busqueda.trim() !== '') {
            const q = busqueda.toLowerCase();
            const matchNombre = (prod.nombre || '').toLowerCase().includes(q);
            const matchCat = (prod.categoria || '').toLowerCase().includes(q);
            if (!matchNombre && !matchCat) return false;
        }

        return true;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9D9167]">
                        Inventario y Colecciones
                    </span>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#442D1C] mt-1">
                        Gestión de Prendas (CRUD)
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={abrirModalCrear}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] text-xs font-semibold uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    <span>Nueva Prenda</span>
                </button>
            </div>

            {notificacion && (
                <div className="p-3.5 rounded-xl bg-[#9D9167]/25 border border-[#9D9167] text-[#442D1C] text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6c6241] shrink-0" />
                    <span>{notificacion}</span>
                </div>
            )}

            <div className="bg-white/80 border border-[#E8D1A7] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por nombre o categoría..."
                        className="w-full pl-10 pr-4 py-2 bg-[#FAF5EC] border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                    />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    {[
                        { id: 'TODOS', label: `Todos (${productos.length})` },
                        { id: 'ACTIVOS', label: `Activos (${productos.filter((p) => p.activo).length})` },
                        { id: 'INACTIVOS', label: `Inactivos (${productos.filter((p) => !p.activo).length})` },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setFiltroEstado(tab.id)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                                filtroEstado === tab.id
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
                                <th className="py-3.5 px-4">Prenda</th>
                                <th className="py-3.5 px-4">Categoría</th>
                                <th className="py-3.5 px-4">Precio</th>
                                <th className="py-3.5 px-4">Stock</th>
                                <th className="py-3.5 px-4">Estado Lógico</th>
                                <th className="py-3.5 px-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8D1A7]/60">
                            {productosFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-xs text-[#84592B]">
                                        No se encontraron prendas con los criterios seleccionados.
                                    </td>
                                </tr>
                            ) : (
                                productosFiltrados.map((prod) => (
                                    <tr
                                        key={prod.id}
                                        className={`transition-colors ${
                                            prod.activo ? 'hover:bg-[#FAF5EC]/70' : 'bg-[#743014]/5 opacity-75'
                                        }`}
                                    >
                                        <td className="py-3.5 px-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={prod.imagen}
                                                    alt={prod.nombre}
                                                    className="w-12 h-14 rounded-xl object-cover bg-[#E8D1A7]/30 shrink-0 border border-[#E8D1A7]"
                                                />
                                                <div>
                                                    <p className="font-serif font-bold text-[#442D1C] line-clamp-1">
                                                        {prod.nombre}
                                                    </p>
                                                    <div className="flex items-center gap-1.5 mt-0.5">
                                                        <span className="text-[11px] text-[#84592B]">
                                                            Tallas: {(prod.tallas || []).join(', ')}
                                                        </span>
                                                        {prod.esNovedad && (
                                                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-[#743014]/15 text-[#743014] text-[10px] font-bold">
                                                                <Sparkles className="w-2.5 h-2.5" /> Novedad
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="py-3.5 px-4 text-xs font-medium text-[#442D1C]">
                                            {prod.categoria}
                                        </td>

                                        <td className="py-3.5 px-4 font-bold text-[#743014]">
                                            Bs. {prod.precio}
                                        </td>

                                        <td className="py-3.5 px-4">
                                            <span
                                                className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                                    prod.stock <= 5
                                                        ? 'bg-[#743014]/15 text-[#743014]'
                                                        : 'bg-[#FAF5EC] border border-[#E8D1A7] text-[#442D1C]'
                                                }`}
                                            >
                                                {prod.stock} unid.
                                            </span>
                                        </td>

                                        <td className="py-3.5 px-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                                                    prod.activo
                                                        ? 'bg-[#9D9167]/25 text-[#442D1C]'
                                                        : 'bg-[#743014]/15 text-[#743014]'
                                                }`}
                                            >
                                                <span
                                                    className={`w-2 h-2 rounded-full ${
                                                        prod.activo ? 'bg-[#6c6241]' : 'bg-[#743014]'
                                                    }`}
                                                />
                                                {prod.activo ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>

                                        <td className="py-3.5 px-4 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => abrirModalEditar(prod)}
                                                    className="p-2 rounded-xl bg-[#FAF5EC] hover:bg-[#E8D1A7] text-[#442D1C] border border-[#E8D1A7] transition-colors cursor-pointer"
                                                    title="Editar prenda"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleEstado(prod)}
                                                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                                                        prod.activo
                                                            ? 'bg-[#743014]/10 hover:bg-[#743014] text-[#743014] hover:text-[#FAF5EC] border-[#743014]/30'
                                                            : 'bg-[#9D9167]/20 hover:bg-[#9D9167] text-[#442D1C] border-[#9D9167]'
                                                    }`}
                                                    title={
                                                        prod.activo
                                                            ? 'Desactivar prenda (Eliminación lógica)'
                                                            : 'Reactivar prenda en tienda'
                                                    }
                                                >
                                                    <Power className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#442D1C]/60 backdrop-blur-xs overflow-y-auto">
                    <div className="bg-[#FAF5EC] border border-[#E8D1A7] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-xl my-8 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-4 border-b border-[#E8D1A7]">
                            <h2 className="font-serif text-xl font-bold text-[#442D1C]">
                                {modoEdicion ? 'Editar Prenda del Catálogo' : 'Registrar Nueva Prenda'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModalAbierto(false)}
                                className="p-1.5 rounded-lg text-[#84592B] hover:bg-[#E8D1A7]/40 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {errorForm && (
                            <div className="mt-4 p-3 rounded-xl bg-[#743014]/10 border border-[#743014]/30 text-[#743014] flex items-center gap-2 text-xs font-medium">
                                <ShieldAlert className="w-4 h-4 shrink-0" />
                                <span>{errorForm}</span>
                            </div>
                        )}

                        <form onSubmit={handleGuardar} className="mt-5 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                        Nombre de la Prenda
                                    </label>
                                    <input
                                        type="text"
                                        value={form.nombre}
                                        onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                                        disabled={guardando}
                                        placeholder="Ej. Blazer Lino Natural"
                                        className="w-full px-3.5 py-2 bg-white border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                        Colección / Categoría
                                    </label>
                                    <select
                                        value={form.categoria}
                                        onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                                        disabled={guardando}
                                        className="w-full px-3.5 py-2 bg-white border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                                    >
                                        <option value="Mujeres">Mujeres</option>
                                        <option value="Hombres">Hombres</option>
                                        <option value="Ropa Deportiva">Ropa Deportiva</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                        Precio (Bs.)
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={form.precio}
                                        onChange={(e) => setForm({ ...form, precio: e.target.value })}
                                        disabled={guardando}
                                        placeholder="250"
                                        className="w-full px-3.5 py-2 bg-white border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                        Stock Disponible
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={form.stock}
                                        onChange={(e) => setForm({ ...form, stock: e.target.value })}
                                        disabled={guardando}
                                        placeholder="15"
                                        className="w-full px-3.5 py-2 bg-white border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                                    />
                                </div>

                                <label className="flex items-center gap-2.5 p-2.5 bg-white border border-[#E8D1A7] rounded-xl cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.esNovedad}
                                        onChange={(e) => setForm({ ...form, esNovedad: e.target.checked })}
                                        disabled={guardando}
                                        className="accent-[#743014] w-4 h-4"
                                    />
                                    <span className="text-xs font-semibold text-[#442D1C]">
                                        Destacar como Novedad
                                    </span>
                                </label>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                        Tallas Disponibles
                                    </label>
                                    <div className="flex gap-2">
                                        {TALLAS_DISPONIBLES.map((t) => {
                                            const activa = form.tallas.includes(t);
                                            return (
                                                <button
                                                    key={t}
                                                    type="button"
                                                    onClick={() => toggleTalla(t)}
                                                    className={`w-10 h-9 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                                        activa
                                                            ? 'bg-[#743014] text-[#FAF5EC] border-[#743014]'
                                                            : 'bg-white text-[#442D1C] border-[#E8D1A7]'
                                                    }`}
                                                >
                                                    {t}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                        Colores (separados por coma)
                                    </label>
                                    <input
                                        type="text"
                                        value={form.coloresTexto}
                                        onChange={(e) => setForm({ ...form, coloresTexto: e.target.value })}
                                        placeholder="Ej. Arena, Terracota, Oliva"
                                        className="w-full px-3.5 py-2 bg-white border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                    Material y Confección
                                </label>
                                <input
                                    type="text"
                                    value={form.tela}
                                    onChange={(e) => setForm({ ...form, tela: e.target.value })}
                                    placeholder="Ej. 100% Algodón peinado con acabado suave"
                                    className="w-full px-3.5 py-2 bg-white border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-1">
                                    Descripción Comercial
                                </label>
                                <textarea
                                    rows={2}
                                    value={form.descripcion}
                                    onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                                    placeholder="Detalles del corte, caída y estilo de la prenda..."
                                    className="w-full px-3.5 py-2 bg-white border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] focus:outline-none focus:border-[#84592B]"
                                />
                            </div>

                            <div className="p-4 rounded-2xl bg-white border border-[#E8D1A7] space-y-3">
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C]">
                                    Fotografía de la Prenda
                                </label>

                                <div className="flex flex-col sm:flex-row gap-3 items-center">
                                    <div className="w-16 h-20 rounded-xl bg-[#FAF5EC] border border-[#E8D1A7] flex items-center justify-center overflow-hidden shrink-0">
                                        {form.imagen ? (
                                            <img
                                                src={form.imagen}
                                                alt="Vista previa"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <ImageIcon className="w-6 h-6 text-[#9D9167]" />
                                        )}
                                    </div>

                                    <div className="flex-1 w-full space-y-2">
                                        <input
                                            type="text"
                                            value={form.imagen}
                                            onChange={(e) => setForm({ ...form, imagen: e.target.value })}
                                            placeholder="Pega una URL o ruta (/images/prendas/foto.jpg)"
                                            className="w-full px-3 py-1.5 bg-[#FAF5EC] border border-[#E8D1A7] rounded-lg text-xs text-[#442D1C]"
                                        />

                                        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#E8D1A7]/60 hover:bg-[#E8D1A7] text-[#442D1C] text-xs font-semibold cursor-pointer transition-colors">
                                            <Upload className="w-3.5 h-3.5" />
                                            <span>O subir imagen desde mi PC</span>
                                            <input type="file" accept="image/*" onChange={handleSubirArchivoImagen} className="hidden" />
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-3 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setModalAbierto(false)}
                                    disabled={guardando}
                                    className="px-5 py-2.5 rounded-xl border border-[#E8D1A7] text-xs font-semibold text-[#84592B] hover:bg-[#E8D1A7]/30 cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={guardando}
                                    className="px-6 py-2.5 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] text-xs font-semibold uppercase tracking-wider shadow-sm cursor-pointer disabled:opacity-50"
                                >
                                    {guardando
                                        ? 'Guardando...'
                                        : modoEdicion
                                        ? 'Guardar Cambios'
                                        : 'Publicar Prenda'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}