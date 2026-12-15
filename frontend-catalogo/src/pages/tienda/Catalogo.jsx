import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { Search, SlidersHorizontal, Sparkles, ArrowRight, Eye } from 'lucide-react';

export default function Catalogo() {
    const { productos, cargandoProductos, refrescarProductos } = useStore();
    const [searchParams, setSearchParams] = useSearchParams();

    const [categoriaActiva, setCategoriaActiva] = useState('Todos');
    const [tallaActiva, setTallaActiva] = useState('Todas');
    const [busqueda, setBusqueda] = useState('');

    useEffect(() => {
        refrescarProductos(false);
    }, [refrescarProductos]);

    useEffect(() => {
        const catUrl = searchParams.get('categoria');
        if (!catUrl || catUrl === 'todos') {
            setCategoriaActiva('Todos');
        } else if (catUrl === 'novedades') {
            setCategoriaActiva('Novedades');
        } else if (catUrl === 'mujeres') {
            setCategoriaActiva('Mujeres');
        } else if (catUrl === 'hombres') {
            setCategoriaActiva('Hombres');
        } else if (catUrl === 'deportiva') {
            setCategoriaActiva('Ropa Deportiva');
        }
    }, [searchParams]);

    const seleccionarCategoria = (cat) => {
        setCategoriaActiva(cat);
        if (cat === 'Todos') {
            setSearchParams({});
        } else if (cat === 'Novedades') {
            setSearchParams({ categoria: 'novedades' });
        } else if (cat === 'Mujeres') {
            setSearchParams({ categoria: 'mujeres' });
        } else if (cat === 'Hombres') {
            setSearchParams({ categoria: 'hombres' });
        } else if (cat === 'Ropa Deportiva') {
            setSearchParams({ categoria: 'deportiva' });
        }
    };

    const productosFiltrados = productos.filter((prod) => {
        if (prod.activo === false) return false;
        if (categoriaActiva === 'Novedades' && !prod.esNovedad) return false;
        if (
            categoriaActiva !== 'Todos' &&
            categoriaActiva !== 'Novedades' &&
            prod.categoria !== categoriaActiva
        ) {
            return false;
        }
        const tallasProd = Array.isArray(prod.tallas) && prod.tallas.length > 0
            ? prod.tallas
            : ['S', 'M', 'L', 'XL'];
        if (tallaActiva !== 'Todas' && !tallasProd.includes(tallaActiva)) {
            return false;
        }
        if (busqueda.trim() !== '') {
            const termino = busqueda.toLowerCase();
            const coincideNombre = (prod.nombre || '').toLowerCase().includes(termino);
            const coincideTela = (prod.tela || prod.descripcion || '').toLowerCase().includes(termino);
            if (!coincideNombre && !coincideTela) return false;
        }
        return true;
    });

    const categoriasBotones = ['Todos', 'Novedades', 'Mujeres', 'Hombres', 'Ropa Deportiva'];
    const tallasBotones = ['Todas', 'S', 'M', 'L', 'XL'];

    return (
        <div className="space-y-10">
            <section className="relative overflow-hidden rounded-3xl bg-[#442D1C] text-[#FAF5EC] p-8 sm:p-12 lg:p-16 shadow-md">
                <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-[#743014]/40 blur-3xl pointer-events-none" />
                <div className="absolute right-10 bottom-0 w-64 h-64 rounded-full bg-[#9D9167]/20 blur-2xl pointer-events-none" />
                <div className="relative z-10 max-w-2xl">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E8D1A7]/15 border border-[#E8D1A7]/30 text-xs font-medium tracking-widest uppercase text-[#E8D1A7] mb-4">
                        <Sparkles className="w-3.5 h-3.5" />
                        Colección Artesanal 2026
                    </span>
                    <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight text-[#FAF5EC]">
                        Diseño con identidad, confeccionado para perdurar.
                    </h1>
                    <p className="mt-4 text-sm sm:text-base text-[#E8D1A7]/90 leading-relaxed max-w-xl">
                        Explora nuestras prendas exclusivas elaboradas con telas seleccionadas, cortes contemporáneos y acabados de taller.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                        <button
                            onClick={() => seleccionarCategoria('Novedades')}
                            className="px-6 py-3 rounded-xl bg-[#743014] hover:bg-[#84592B] text-[#FAF5EC] text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
                        >
                            <span>Ver Novedades</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => seleccionarCategoria('Todos')}
                            className="px-6 py-3 rounded-xl bg-[#FAF5EC]/10 hover:bg-[#FAF5EC]/20 border border-[#E8D1A7]/30 text-[#FAF5EC] text-sm font-medium transition-colors cursor-pointer"
                        >
                            Explorar Todo el Catálogo
                        </button>
                    </div>
                </div>
            </section>

            <section className="bg-white/70 border border-[#E8D1A7] rounded-2xl p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                        {categoriasBotones.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => seleccionarCategoria(cat)}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                                    categoriaActiva === cat
                                        ? 'bg-[#743014] text-[#FAF5EC] shadow-xs'
                                        : 'bg-[#FAF5EC] text-[#442D1C] border border-[#E8D1A7] hover:bg-[#E8D1A7]/40'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full md:w-72">
                        <Search className="w-4 h-4 text-[#84592B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar prenda o tela..."
                            className="w-full pl-10 pr-4 py-2 bg-[#FAF5EC] border border-[#E8D1A7] rounded-xl text-sm text-[#442D1C] placeholder-[#9D9167] focus:outline-none focus:border-[#84592B]"
                        />
                    </div>
                </div>

                <div className="pt-3 border-t border-[#E8D1A7]/60 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <SlidersHorizontal className="w-4 h-4 text-[#84592B]" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#84592B]">
                            Filtrar por talla:
                        </span>
                        <div className="flex gap-1.5">
                            {tallasBotones.map((talla) => (
                                <button
                                    key={talla}
                                    onClick={() => setTallaActiva(talla)}
                                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                        tallaActiva === talla
                                            ? 'bg-[#84592B] text-[#FAF5EC]'
                                            : 'bg-[#FAF5EC] text-[#442D1C] border border-[#E8D1A7] hover:bg-[#E8D1A7]/40'
                                    }`}
                                >
                                    {talla}
                                </button>
                            ))}
                        </div>
                    </div>

                    <p className="text-xs text-[#84592B]">
                        Mostrando <strong className="text-[#442D1C]">{productosFiltrados.length}</strong> prendas disponibles
                    </p>
                </div>
            </section>

            {cargandoProductos ? (
                <div className="text-center py-16 bg-white/50 border border-[#E8D1A7] rounded-2xl">
                    <p className="font-serif text-xl text-[#442D1C]">Cargando catálogo...</p>
                    <p className="text-sm text-[#84592B] mt-1">Consultando prendas en el servidor.</p>
                </div>
            ) : productosFiltrados.length === 0 ? (
                <div className="text-center py-16 bg-white/50 border border-[#E8D1A7] rounded-2xl">
                    <p className="font-serif text-xl text-[#442D1C]">
                        No encontramos prendas con esos filtros
                    </p>
                    <p className="text-sm text-[#84592B] mt-1">
                        Intenta seleccionar otra categoría o limpiar tu búsqueda.
                    </p>
                    <button
                        onClick={() => {
                            seleccionarCategoria('Todos');
                            setTallaActiva('Todas');
                            setBusqueda('');
                        }}
                        className="mt-4 px-5 py-2.5 rounded-xl bg-[#743014] text-[#FAF5EC] text-xs font-semibold cursor-pointer"
                    >
                        Restablecer filtros
                    </button>
                </div>
            ) : (
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                    {productosFiltrados.map((prenda) => {
                        const tallasDisponibles =
                            Array.isArray(prenda.tallas) && prenda.tallas.length > 0
                                ? prenda.tallas
                                : ['S', 'M', 'L', 'XL'];
                        return (
                            <article
                                key={prenda.id}
                                className="group bg-white/80 border border-[#E8D1A7] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <Link
                                        to={`/prenda/${prenda.id}`}
                                        className="block relative aspect-[4/5] overflow-hidden bg-[#E8D1A7]/30"
                                    >
                                        <img
                                            src={prenda.imagen}
                                            alt={prenda.nombre}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                                            {prenda.esNovedad && (
                                                <span className="px-2.5 py-1 rounded-full bg-[#743014] text-[#FAF5EC] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                                                    Novedad
                                                </span>
                                            )}
                                            <span className="px-2.5 py-1 rounded-full bg-[#FAF5EC]/90 text-[#442D1C] text-[10px] font-semibold uppercase tracking-wider">
                                                {prenda.categoria}
                                            </span>
                                        </div>

                                        {prenda.stock === 0 && (
                                            <div className="absolute inset-0 bg-[#442D1C]/60 flex items-center justify-center">
                                                <span className="px-4 py-1.5 rounded-full bg-[#FAF5EC] text-[#743014] text-xs font-bold uppercase tracking-widest">
                                                    Agotado
                                                </span>
                                            </div>
                                        )}
                                    </Link>

                                    <div className="p-5">
                                        <div className="flex items-start justify-between gap-2">
                                            <Link
                                                to={`/prenda/${prenda.id}`}
                                                className="font-serif text-lg font-bold text-[#442D1C] group-hover:text-[#743014] transition-colors line-clamp-1"
                                            >
                                                {prenda.nombre}
                                            </Link>
                                            <span className="font-bold text-base text-[#743014] shrink-0">
                                                Bs. {prenda.precio}
                                            </span>
                                        </div>
                                        <p className="text-xs text-[#84592B] mt-1 line-clamp-1">
                                            {prenda.tela || prenda.descripcion}
                                        </p>

                                        <div className="mt-3 flex items-center gap-1.5">
                                            <span className="text-[11px] text-[#9D9167] mr-1">Tallas:</span>
                                            {tallasDisponibles.map((t) => (
                                                <span
                                                    key={t}
                                                    className="px-2 py-0.5 text-[11px] font-medium rounded bg-[#FAF5EC] border border-[#E8D1A7] text-[#442D1C]"
                                                >
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="px-5 pb-5">
                                    <Link
                                        to={`/prenda/${prenda.id}`}
                                        className="w-full py-2.5 px-4 rounded-xl bg-[#FAF5EC] hover:bg-[#743014] text-[#442D1C] hover:text-[#FAF5EC] border border-[#E8D1A7] hover:border-[#743014] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                                    >
                                        <Eye className="w-4 h-4" />
                                        <span>Ver Detalles y Elegir Talla</span>
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </section>
            )}
        </div>
    );
}