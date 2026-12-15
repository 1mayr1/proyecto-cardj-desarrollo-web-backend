import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ rolPermitido }) {
    const { usuarioActual } = useAuth();

    if (!usuarioActual) {
        return <Navigate to="/login" replace />;
    }

    if (rolPermitido && usuarioActual.rol !== rolPermitido) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}