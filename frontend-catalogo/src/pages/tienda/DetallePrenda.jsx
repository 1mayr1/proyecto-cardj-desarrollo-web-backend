import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import {
    ArrowLeft,
    ShoppingBag,
    Check,
    Ruler,
    ShieldCheck,
    Truck,
    Sparkles,
    Minus,
    Plus,
    X,
} from 'lucide-react';

export default function DetallePrenda() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { productos, cargandoProductos, agregarAlCarrito } = useStore();

    const prenda = productos.find((p) => Number(p.id) === Number(id) && p.activo);

    const [tallaSeleccionada, setTallaSeleccionada] = useState('');
    const [colorSeleccionado, setColorSeleccionado] = useState('');
    const [cantidad, setCantidad] = useState(1);

    const [modalTallasAbierto, setModalTallasAbierto] = useState(false);
    const [mensajeAgregado, setMensajeAgregado] = useState(false);
    const [errorSeleccion, setErrorSeleccion] = useState('');

    useEffect(() => {
        if (prenda) {
            if (prenda.tallas?.length > 0) setTallaSeleccionada(prenda.tallas[0]);
            if (prenda.colores?.length > 0) setColorSeleccionado(prenda.colores[0]);
            setCantidad(1);
        }
    }, [prenda]);

    if (cargandoProductos) {
        return (
            <div className="bg-white/70 border border-[#E8D1A7] rounded-2xl p-12 text-center my-8 max-w-lg mx-auto">
                <h2 className="font-serif text-xl font-bold text-[#442D1C]">
                    Cargando prenda...
                </h2>
                <p className="text-xs text-[#84592B] mt-2">
                    Consultando disponibilidad y stock en el catálogo.
                </p>
            </div>
        );
    }

    if (!prenda) {
        return (
            <div className="bg-white/70 border border-[#E8D1A7] rounded-2xl p-12 text-center my-8 max-w-lg mx-auto">
                <h2 className="font-serif text-2xl font-bold text-[#442D1C]">
                    Prenda no disponible
                </h2>
                <p className="text-sm text-[#84592B] mt-2">
                    El modelo que buscas no se encuentra activo en nuestro catálogo actual.
                </p>
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 rounded-xl bg-[#743014] text-[#FAF5EC] text-xs font-semibold uppercase tracking-wider"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver al Catálogo</span>
                </Link>
            </div>
        );
    }

    const handleAgregar = () => {
        setErrorSeleccion('');

        if (!tallaSeleccionada || !colorSeleccionado) {
            setErrorSeleccion('Por favor, selecciona una talla y un color.');
            return false;
        }

        if (prenda.stock <= 0) {
            setErrorSeleccion('Esta prenda se encuentra agotada temporalmente.');
            return false;
        }

        if (cantidad > prenda.stock) {
            setErrorSeleccion(`Solo quedan ${prenda.stock} unidades disponibles.`);
            return false;
        }

        agregarAlCarrito(prenda, tallaSeleccionada, colorSeleccionado, cantidad);
        setMensajeAgregado(true);

        setTimeout(() => {
            setMensajeAgregado(false);
        }, 2500);

        return true;
    };

    return (
        <div className="space-y-8">
            <div>
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#84592B] hover:text-[#743014] transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver a la colección</span>
                </Link>
            </div>

            <div className="bg-white/80 border border-[#E8D1A7] rounded-3xl p-6 sm:p-10 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#E8D1A7]/30 border border-[#E8D1A7]">
                    <img
                        src={prenda.imagen}
                        alt={prenda.nombre}
                        className="w-full h-full object-cover"
                    />
                    {prenda.esNovedad && (
                        <span className="absolute top-4 left-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#743014] text-[#FAF5EC] text-xs font-bold uppercase tracking-wider shadow-xs">
                            <Sparkles className="w-3.5 h-3.5" />
                            Novedad
                        </span>
                    )}
                </div>

                <div className="flex flex-col justify-between space-y-6">
                    <div className="space-y-5">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9D9167]">
                                Colección {prenda.categoria}
                            </span>
                            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#442D1C] mt-1">
                                {prenda.nombre}
                            </h1>
                            <div className="mt-3 flex items-center gap-4">
                                <span className="text-2xl font-bold text-[#743014]">
                                    Bs. {prenda.precio}
                                </span>
                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                        prenda.stock > 0
                                            ? 'bg-[#9D9167]/20 text-[#442D1C]'
                                            : 'bg-[#743014]/15 text-[#743014]'
                                    }`}
                                >
                                    {prenda.stock > 0
                                        ? `En stock (${prenda.stock} disponibles)`
                                        : 'Agotado'}
                                </span>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-[#E8D1A7]/70 space-y-2">
                            <p className="text-sm text-[#442D1C]/90 leading-relaxed">
                                {prenda.descripcion}
                            </p>
                            <p className="text-xs text-[#84592B]">
                                <strong className="text-[#442D1C]">Composición y tela:</strong> {prenda.tela}
                            </p>
                        </div>

                        <div className="pt-2">
                            <span className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-2">
                                Color: <span className="text-[#84592B] font-normal">{colorSeleccionado}</span>
                            </span>
                            <div className="flex flex-wrap gap-2.5">
                                {prenda.colores.map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        onClick={() => setColorSeleccionado(color)}
                                        className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                                            colorSeleccionado === color
                                                ? 'bg-[#442D1C] text-[#FAF5EC] border-[#442D1C] shadow-xs'
                                                : 'bg-[#FAF5EC] text-[#442D1C] border-[#E8D1A7] hover:border-[#84592B]'
                                        }`}
                                    >
                                        {color}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-2">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#442D1C]">
                                    Talla: <span className="text-[#84592B] font-normal">{tallaSeleccionada}</span>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setModalTallasAbierto(true)}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#743014] hover:underline cursor-pointer"
                                >
                                    <Ruler className="w-3.5 h-3.5" />
                                    <span>Guía de Tallas</span>
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-2.5">
                                {prenda.tallas.map((talla) => (
                                    <button
                                        key={talla}
                                        type="button"
                                        onClick={() => setTallaSeleccionada(talla)}
                                        className={`w-12 h-11 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                                            tallaSeleccionada === talla
                                                ? 'bg-[#743014] text-[#FAF5EC] border-[#743014] shadow-xs'
                                                : 'bg-[#FAF5EC] text-[#442D1C] border-[#E8D1A7] hover:border-[#84592B]'
                                        }`}
                                    >
                                        {talla}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-2">
                            <span className="block text-xs font-semibold uppercase tracking-wider text-[#442D1C] mb-2">
                                Cantidad
                            </span>
                            <div className="inline-flex items-center bg-[#FAF5EC] border border-[#E8D1A7] rounded-xl">
                                <button
                                    type="button"
                                    onClick={() => setCantidad((prev) => Math.max(1, prev - 1))}
                                    disabled={prenda.stock === 0}
                                    className="p-2.5 text-[#442D1C] hover:text-[#743014] disabled:opacity-40 cursor-pointer"
                                    aria-label="Disminuir cantidad"
                                >
                                    <Minus className="w-4 h-4" />
                                </button>
                                <span className="px-5 text-sm font-bold text-[#442D1C]">
                                    {cantidad}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCantidad((prev) => Math.min(prenda.stock, prev + 1))
                                    }
                                    disabled={prenda.stock === 0 || cantidad >= prenda.stock}
                                    className="p-2.5 text-[#442D1C] hover:text-[#743014] disabled:opacity-40 cursor-pointer"
                                    aria-label="Aumentar cantidad"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-[#E8D1A7] space-y-3">
                        {errorSeleccion && (
                            <p className="text-xs font-medium text-[#743014]">{errorSeleccion}</p>
                        )}

                        {mensajeAgregado && (
                            <div className="p-3 rounded-xl bg-[#9D9167]/20 border border-[#9D9167] text-[#442D1C] text-xs font-semibold flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-[#6c6241]" />
                                    ¡Prenda añadida a tu bolsa de compras!
                                </span>
                                <Link to="/carrito" className="text-[#743014] underline">
                                    Ver carrito
                                </Link>
                            </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                type="button"
                                onClick={handleAgregar}
                                disabled={prenda.stock === 0}
                                className="flex-1 py-3.5 px-6 rounded-xl bg-[#743014] hover:bg-[#442D1C] text-[#FAF5EC] text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ShoppingBag className="w-4 h-4" />
                                <span>
                                    {prenda.stock > 0 ? 'Agregar al Carrito' : 'Sin Stock'}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    const agregado = handleAgregar();
                                    if (agregado && prenda.stock > 0) navigate('/carrito');
                                }}
                                disabled={prenda.stock === 0}
                                className="py-3.5 px-6 rounded-xl bg-[#E8D1A7]/60 hover:bg-[#E8D1A7] text-[#442D1C] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                            >
                                Comprar Ahora
                            </button>
                        </div>

                        <div className="pt-4 grid grid-cols-2 gap-3 text-xs text-[#84592B]">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-[#9D9167] shrink-0" />
                                <span>Confección nacional garantizada</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Truck className="w-4 h-4 text-[#9D9167] shrink-0" />
                                <span>Envíos a todo el país</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {modalTallasAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#442D1C]/60 backdrop-blur-xs">
                    <div className="bg-[#FAF5EC] border border-[#E8D1A7] rounded-2xl max-w-md w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-[#E8D1A7]">
                            <div className="flex items-center gap-2">
                                <Ruler className="w-5 h-5 text-[#743014]" />
                                <h3 className="font-serif text-lg font-bold text-[#442D1C]">
                                    Guía de Tallas CARDJ
                                </h3>
                            </div>
                            <button
                                onClick={() => setModalTallasAbierto(false)}
                                className="p-1.5 rounded-lg text-[#84592B] hover:bg-[#E8D1A7]/40 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-xs text-[#84592B] mt-3 mb-4">
                            Medidas expresadas en centímetros (cm) tomadas sobre la prenda plana:
                        </p>

                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#E8D1A7]/50 text-[#442D1C]">
                                        <th className="p-2.5 rounded-tl-lg">Talla</th>
                                        <th className="p-2.5">Pecho (cm)</th>
                                        <th className="p-2.5">Cintura (cm)</th>
                                        <th className="p-2.5 rounded-tr-lg">Largo (cm)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E8D1A7]">
                                    <tr>
                                        <td className="p-2.5 font-bold">S</td>
                                        <td className="p-2.5">88 - 92</td>
                                        <td className="p-2.5">70 - 74</td>
                                        <td className="p-2.5">64</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-bold">M</td>
                                        <td className="p-2.5">94 - 98</td>
                                        <td className="p-2.5">76 - 80</td>
                                        <td className="p-2.5">66</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-bold">L</td>
                                        <td className="p-2.5">100 - 104</td>
                                        <td className="p-2.5">82 - 86</td>
                                        <td className="p-2.5">68</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2.5 font-bold">XL</td>
                                        <td className="p-2.5">106 - 110</td>
                                        <td className="p-2.5">88 - 92</td>
                                        <td className="p-2.5">70</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <button
                            onClick={() => setModalTallasAbierto(false)}
                            className="mt-5 w-full py-2.5 rounded-xl bg-[#442D1C] text-[#FAF5EC] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                        >
                            Entendido
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}