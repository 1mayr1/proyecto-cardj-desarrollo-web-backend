import { apiRequest } from './api';

export interface Producto {
    id: number;
    nombre: string;
    descripcion: string | null;
    categoria: string;
    precio: number;
    stock: number;
    imagenUrl: string | null;
    activo: boolean;
}

export const productosService = {
    listar(incluirInactivos = false) {
        const query = incluirInactivos ? '?incluirInactivos=true' : '';
        return apiRequest<Producto[]>(`/productos${query}`);
    },
    obtenerPorId(id: number) {
        return apiRequest<Producto>(`/productos/${id}`);
    },
    crear(payload: Omit<Producto, 'id' | 'activo'>) {
        return apiRequest<Producto>('/productos', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },
    actualizar(id: number, payload: Partial<Producto>) {
        return apiRequest<Producto>(`/productos/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(payload),
        });
    },
    eliminarLogico(id: number) {
        return apiRequest(`/productos/${id}`, {
            method: 'DELETE',
        });
    },
    restaurar(id: number) {
        return apiRequest(`/productos/${id}/restaurar`, {
            method: 'PATCH',
        });
    },
};