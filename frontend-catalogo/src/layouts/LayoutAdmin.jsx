import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Shirt,
    ClipboardList,
    ShieldCheck,
    Store,
    LogOut,
    Menu,
    X,
    Scissors,
} from 'lucide-react';

export default function LayoutAdmin() {
    const [sidebarAbierto, setSidebarAbierto] = useState(false);
    const navigate = useNavigate();
    const { usuarioActual, logout } = useAuth();

    const enlacesAdmin = [
        {
            nombre: 'Dashboard y Estadísticas',
            ruta: '/admin/dashboard',
            icono: LayoutDashboard,
        },
        {
            nombre: 'Catálogo de Prendas (CRUD)',
            ruta: '/admin/productos',
            icono: Shirt,
        },
        {
            nombre: 'Pedidos y Confección',
            ruta: '/admin/pedidos',
            icono: ClipboardList,
        },
        {
            nombre: 'Logs de Acceso (Auditoría)',
            ruta: '/admin/logs',
            icono: ShieldCheck,
        },
    ];

    const handleCerrarSesion = async () => {
        await logout();
        navigate('/login', { replace: true });
    };

    return (
        <div className="min-h-screen flex bg-[#FAF5EC] text-[#442D1C]">
            {sidebarAbierto && (
                <div
                    className="fixed inset-0 z-40 bg-[#442D1C]/60 backdrop-blur-xs lg:hidden"
                    onClick={() => setSidebarAbierto(false)}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#442D1C] text-[#E8D1A7] flex flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0 ${
                    sidebarAbierto ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div>
                    <div className="h-20 px-6 flex items-center justify-between border-b border-[#84592B]/40">
                        <Link to="/admin/dashboard" className="flex items-center gap-2.5">
                            <Scissors className="w-6 h-6 text-[#9D9167]" />
                            <div>
                                <span className="font-serif text-xl font-bold tracking-[0.2em] text-[#FAF5EC] block">
                                    CARDJ
                                </span>
                                <span className="text-[10px] uppercase tracking-widest text-[#9D9167] block -mt-1">
                                    Panel de Gestión
                                </span>
                            </div>
                        </Link>

                        <button
                            onClick={() => setSidebarAbierto(false)}
                            className="p-1.5 rounded-lg text-[#E8D1A7] hover:bg-[#84592B]/30 lg:hidden cursor-pointer"
                            aria-label="Cerrar menú lateral"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <nav className="px-4 py-6 space-y-1.5">
                        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-[#9D9167]">
                            Administración
                        </p>
                        {enlacesAdmin.map((item) => {
                            const Icono = item.icono;
                            return (
                                <NavLink
                                    key={item.ruta}
                                    to={item.ruta}
                                    onClick={() => setSidebarAbierto(false)}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors ${
                                            isActive
                                                ? 'bg-[#743014] text-[#FAF5EC] shadow-sm'
                                                : 'text-[#E8D1A7]/85 hover:bg-[#84592B]/30 hover:text-[#FAF5EC]'
                                        }`
                                    }
                                >
                                    <Icono className="w-5 h-5 shrink-0" />
                                    <span>{item.nombre}</span>
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                <div className="p-4 border-t border-[#84592B]/40 space-y-2">
                    <Link
                        to="/"
                        className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-[#E8D1A7] hover:bg-[#84592B]/30 transition-colors"
                    >
                        <Store className="w-5 h-5 text-[#9D9167]" />
                        <span>Ver Tienda Pública</span>
                    </Link>
                    <button
                        type="button"
                        onClick={handleCerrarSesion}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#FAF5EC] bg-[#743014]/70 hover:bg-[#743014] transition-colors cursor-pointer"
                    >
                        <LogOut className="w-5 h-5" />
                        <span>Cerrar Sesión</span>
                    </button>
                </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-20 bg-[#FAF5EC] border-b border-[#E8D1A7] px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarAbierto(true)}
                            className="p-2 rounded-lg text-[#442D1C] hover:bg-[#E8D1A7]/40 lg:hidden cursor-pointer"
                            aria-label="Abrir menú"
                        >
                            <Menu className="w-6 h-6 text-[#743014]" />
                        </button>
                        <h1 className="font-serif text-lg sm:text-xl font-semibold text-[#442D1C]">
                            Taller y Confección CARDJ
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-semibold text-[#442D1C]">
                                {usuarioActual?.nombre || 'Administrador'}
                            </p>
                            <p className="text-xs text-[#84592B]">
                                Acceso Total ({usuarioActual?.rol})
                            </p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-[#84592B] text-[#FAF5EC] font-serif font-bold flex items-center justify-center shadow-xs uppercase">
                            {usuarioActual?.nombre ? usuarioActual.nombre.charAt(0) : 'C'}
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}