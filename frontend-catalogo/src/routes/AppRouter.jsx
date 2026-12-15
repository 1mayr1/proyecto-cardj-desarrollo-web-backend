import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LayoutTienda from '../layouts/LayoutTienda';
import LayoutAdmin from '../layouts/LayoutAdmin';
import ProtectedRoute from './ProtectedRoute';
import Login from '../pages/auth/Login';
import Registro from '../pages/auth/Registro';
import RecuperarClave from '../pages/auth/RecuperarClave';
import Catalogo from '../pages/tienda/Catalogo';
import DetallePrenda from '../pages/tienda/DetallePrenda';
import Carrito from '../pages/tienda/Carrito';
import PerfilCliente from '../pages/tienda/PerfilCliente';
import Contacto from '../pages/tienda/Contacto';
import Dashboard from '../pages/admin/Dashboard';
import GestionProductos from '../pages/admin/GestionProdutos';
import GestionPedidos from '../pages/admin/GestionPedidos';
import LogsAcceso from '../pages/admin/LogsAcceso';

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                {/* RUTAS PÚBLICAS / TIENDA CARDJ */}
                <Route element={<LayoutTienda />}>
                    <Route path="/" element={<Catalogo />} />
                    <Route path="/prenda/:id" element={<DetallePrenda />} />
                    <Route path="/carrito" element={<Carrito />} />
                    <Route path="/contacto" element={<Contacto />} />
                    <Route path="/mi-perfil" element={<PerfilCliente />} />
                </Route>

                {/* RUTAS DE AUTENTICACIÓN */}
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Registro />} />
                <Route path="/recuperar-clave" element={<RecuperarClave />} />

                {/* RUTAS PRIVADAS / PANEL ADMIN */}
                <Route element={<ProtectedRoute rolPermitido="ADMIN" />}>
                    <Route path="/admin" element={<LayoutAdmin />}>
                        <Route index element={<Navigate to="/admin/dashboard" replace />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="productos" element={<GestionProductos />} />
                        <Route path="pedidos" element={<GestionPedidos />} />
                        <Route path="logs" element={<LogsAcceso />} />
                    </Route>
                </Route>

                {/* RUTA COMODÍN */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}