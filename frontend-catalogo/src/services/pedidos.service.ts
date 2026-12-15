import { apiRequest } from './api';

export interface ItemPedidoInput {
  productoId: number;
  cantidad: number;
}

export const pedidosService = {
  crear(payload: { usuarioId?: number; items: ItemPedidoInput[] }) {
    return apiRequest('/pedidos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  listar() {
    return apiRequest('/pedidos');
  },
  actualizarEstado(id: number, estado: string) {
    return apiRequest(`/pedidos/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    });
  },
};