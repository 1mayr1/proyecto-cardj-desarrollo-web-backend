import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingBag, User, MessageCircle, ChevronRight, Scissors } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function LayoutTienda() {
    const [menuAbierto, setMenuAbierto] = useState(false);
    const navigate = useNavigate();
    const { usuarioActual, logout } = useAuth();
    const { cantidadTotalItems } = useStore();

    const categoriasMenu = [
        { nombre: 'Novedades', ruta: '/?categoria=novedades', destacado: true },
        { nombre: 'Toda la Ropa', ruta: '/?categoria=todos' },
        { nombre: 'Mujeres', ruta: '/?categoria=mujeres' },
        { nombre: 'Hombres', ruta: '/?categoria=hombres' },
        { nombre: 'Ropa Deportiva', ruta: '/?categoria=deportiva' },
    ];

    const handleLogout = async () => {
        await logout();
        setMenuAbierto(false);
        navigate('/', { replace: true });
    };

    const rutaCuenta = usuarioActual
        ? usuarioActual.rol === 'ADMIN'
            ? '/admin/dashboard'
            : '/mi-perfil'
        : '/login';

    return (
        <div className="min-h-screen flex flex-col bg-[#FAF5EC] text-[#442D1C]">
            <header className="sticky top-0 z-40 bg-[#FAF5EC]/95 backdrop-blur-sm border-b border-[#E8D1A7]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-2 h-20 grid grid-cols-3 items-center">
                    <div className="flex items-center justify-start">
                        <button
                            onClick={() => setMenuAbierto(true)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#442D1C] hover:bg-[#E8D1A7]/40 transition-colors cursor-pointer"
                            aria-label="Abrir menú de categorías"
                        >
                            <Menu className="w-6 h-6 text-[#743014]" />
                            <span className="text-sm font-medium tracking-wide uppercase hidden sm:inline">
                                Categorías
                            </span>
                        </button>
                    </div>

                    <div className="flex items-center justify-center">
                        <Link to="/" className="text-center group">
                            <span className="font-serif text-2xl sm:text-3xl font-bold tracking-[0.25em] text-[#442D1C] group-hover:text-[#743014] transition-colors">
                                CARDJ
                            </span>
                            <span className="block text-[10px] tracking-[0.3em] uppercase text-[#84592B] -mt-1">
                                Taller & Diseño
                            </span>
                        </Link>
                    </div>

                    <div className="flex items-center justify-end gap-3 sm:gap-5">
                        {usuarioActual ? (
                            <div className="flex items-center gap-3">
                                <Link
                                    to={rutaCuenta}
                                    className="flex items-center gap-1.5 text-sm font-medium text-[#442D1C] hover:text-[#743014] transition-colors"
                                    title={usuarioActual.rol === 'ADMIN' ? 'Ir al Panel Admin' : 'Ver mi perfil'}
                                >
                                    <User className="w-5 h-5 text-[#84592B]" />
                                    <span className="hidden md:inline">
                                        {(usuarioActual.nombre || 'Usuario').split(' ')[0]}
                                    </span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="text-xs font-medium text-[#743014] hover:underline cursor-pointer"
                                >
                                    Salir
                                </button>
                            </div>
                        ) : (
                            <Link
                                to="/login"
                                className="flex items-center gap-1.5 text-sm font-medium text-[#442D1C] hover:text-[#743014] transition-colors"
                            >
                                <User className="w-5 h-5 text-[#84592B]" />
                                <span className="hidden md:inline">Ingresar</span>
                            </Link>
                        )}

                        <Link
                            to="/carrito"
                            className="relative p-2 rounded-full hover:bg-[#E8D1A7]/40 transition-colors"
                            aria-label="Ver carrito de compras"
                        >
                            <ShoppingBag className="w-5 h-5 text-[#442D1C]" />
                            {cantidadTotalItems > 0 && (
                                <span className="absolute top-0.5 right-0.5 bg-[#743014] text-[#FAF5EC] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                                    {cantidadTotalItems}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </header>

            {menuAbierto && (
                <div className="fixed inset-0 z-50 flex">
                    <div
                        className="fixed inset-0 bg-[#442D1C]/50 backdrop-blur-xs transition-opacity"
                        onClick={() => setMenuAbierto(false)}
                    />
                    <aside className="relative w-80 max-w-[85vw] bg-[#FAF5EC] h-full shadow-2xl border-r border-[#E8D1A7] flex flex-col justify-between z-10">
                        <div>
                            <div className="px-6 h-20 flex items-center justify-between border-b border-[#E8D1A7]">
                                <span className="font-serif text-xl font-bold tracking-[0.2em] text-[#442D1C]">
                                    CARDJ
                                </span>
                                <button
                                    onClick={() => setMenuAbierto(false)}
                                    className="p-2 rounded-lg text-[#84592B] hover:bg-[#E8D1A7]/40 hover:text-[#442D1C] cursor-pointer"
                                    aria-label="Cerrar menú"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <nav className="px-4 py-6 space-y-1">
                                <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-widest text-[#9D9167]">
                                    Colecciones
                                </p>
                                {categoriasMenu.map((item) => (
                                    <Link
                                        key={item.nombre}
                                        to={item.ruta}
                                        onClick={() => setMenuAbierto(false)}
                                        className={`flex items-center justify-between px-3 py-3 rounded-lg text-base transition-colors ${
                                            item.destacado
                                                ? 'font-semibold text-[#743014] bg-[#E8D1A7]/35'
                                                : 'text-[#442D1C] hover:bg-[#E8D1A7]/40'
                                        }`}
                                    >
                                        <span>{item.nombre}</span>
                                        <ChevronRight className="w-4 h-4 text-[#84592B]" />
                                    </Link>
                                ))}
                            </nav>
                            <hr className="border-[#E8D1A7] mx-6" />
                            <div className="px-4 py-5 space-y-1">
                                <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-widest text-[#9D9167]">
                                    Atención y Taller
                                </p>
                                <Link
                                    to="/contacto"
                                    onClick={() => setMenuAbierto(false)}
                                    className="block px-3 py-2.5 rounded-lg text-sm text-[#442D1C] hover:bg-[#E8D1A7]/40"
                                >
                                    Preguntas Frecuentes y Envíos
                                </Link>
                                <Link
                                    to={rutaCuenta}
                                    onClick={() => setMenuAbierto(false)}
                                    className="block px-3 py-2.5 rounded-lg text-sm text-[#84592B] font-medium hover:bg-[#E8D1A7]/40"
                                >
                                    {usuarioActual ? 'Mi Cuenta' : 'Acceso Clientes / Administración'}
                                </Link>
                            </div>
                        </div>

                        <div className="p-6 bg-[#E8D1A7]/30 border-t border-[#E8D1A7]">
                            <div className="flex items-center gap-2 text-xs text-[#84592B]">
                                <Scissors className="w-4 h-4 text-[#743014]" />
                                <span>Prendas confeccionadas artesanalmente a pedido.</span>
                            </div>
                        </div>
                    </aside>
                </div>
            )}

            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Outlet />
            </main>

            <a
                href="https://wa.me/59100000000?text=Hola%20CARDJ,%20quisiera%20consultar%20sobre%20una%20prenda"
                target="_blank"
                rel="noopener noreferrer"
                className="fixed bottom-6 right-6 z-30 flex items-center gap-2 bg-[#9D9167] hover:bg-[#84592B] text-[#FAF5EC] px-4 py-3 rounded-full shadow-lg transition-transform hover:scale-105"
                aria-label="Consultar por WhatsApp"
            >
                <MessageCircle className="w-5 h-5" />
                <span className="text-sm font-medium hidden sm:inline">¿Dudas? Escríbenos</span>
            </a>

            <footer className="bg-[#442D1C] text-[#E8D1A7] mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div>
                        <h3 className="font-serif text-2xl font-bold tracking-[0.2em] text-[#FAF5EC]">
                            CARDJ
                        </h3>
                        <p className="mt-3 text-sm text-[#E8D1A7]/80 leading-relaxed">
                            Confección original y diseños exclusivos hechos con manos artesanas bolivianas
                        </p>
                    </div>

                    <div>
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-[#9D9167] mb-3">
                            Explorar
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/?categoria=novedades" className="hover:text-white transition-colors">
                                    Novedades
                                </Link>
                            </li>
                            <li>
                                <Link to="/?categoria=mujeres" className="hover:text-white transition-colors">
                                    Colección Mujeres
                                </Link>
                            </li>
                            <li>
                                <Link to="/?categoria=hombres" className="hover:text-white transition-colors">
                                    Colección Hombres
                                </Link>
                            </li>
                            <li>
                                <Link to="/?categoria=deportiva" className="hover:text-white transition-colors">
                                    Ropa Deportiva
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-[#9D9167] mb-3">
                            Atención al Cliente
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/contacto" className="hover:text-white transition-colors">
                                    Guía de Tallas y Ajustes
                                </Link>
                            </li>
                            <li>
                                <Link to={rutaCuenta} className="hover:text-white transition-colors">
                                    Mi Cuenta
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-[#84592B]/30 py-4 text-center text-xs text-[#E8D1A7]/60">
                    © {new Date().getFullYear()} CARDJ Confecciones. Todos los derechos reservados.
                </div>
            </footer>
        </div>
    );
}