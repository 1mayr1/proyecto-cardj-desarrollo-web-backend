import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { productosService } from '../services/productos.service';
import { pedidosService } from '../services/pedidos.service';
import { useAuth } from './AuthContext';

const StoreContext = createContext();

function normalizarProductoBackend(prod) {
    return {
        ...prod,
        id: Number(prod.id),
        precio: Number(prod.precio ?? 0),
        stock: Number(prod.stock ?? 0),
        activo: prod.activo !== false,
        esNovedad: Boolean(prod.esNovedad),
        imagen:
            prod.imagenUrl ||
            prod.imagen ||
            'https://placehold.co/600x750/FAF5EC/442D1C?text=CARDJ',
        tela: prod.tela || prod.descripcion || 'Confección artesanal CARDJ',
        descripcion:
            prod.descripcion ||
            'Prenda confeccionada con atención al detalle en el taller CARDJ.',
        tallas:
            Array.isArray(prod.tallas) && prod.tallas.length > 0
                ? prod.tallas
                : ['S', 'M', 'L', 'XL'],
        colores:
            Array.isArray(prod.colores) && prod.colores.length > 0
                ? prod.colores
                : ['Toasted Caramel', 'Spiced Wine', 'Olive Harvest'],
    };
}

export function StoreProvider({ children }) {
    const { usuarioActual } = useAuth();

    const [productos, setProductos] = useState([]);
    const [cargandoProductos, setCargandoProductos] = useState(true);

    const [carrito, setCarrito] = useState(() => {
        try {
            const guardado = localStorage.getItem('cardj_carrito');
            return guardado ? JSON.parse(guardado) : [];
        } catch {
            return [];
        }
    });

    const [pedidos, setPedidos] = useState([]);

    useEffect(() => {
        localStorage.setItem('cardj_carrito', JSON.stringify(carrito));
    }, [carrito]);

    const refrescarProductos = useCallback(async (incluirInactivos = false) => {
        setCargandoProductos(true);
        try {
            const data = await productosService.listar(incluirInactivos);
            const lista = Array.isArray(data)
                ? data.map(normalizarProductoBackend)
                : [];
            setProductos(lista);
            return lista;
        } catch {
            return [];
        } finally {
            setCargandoProductos(false);
        }
    }, []);

    const refrescarPedidos = useCallback(async () => {
        try {
            const data = await pedidosService.listar();
            setPedidos(Array.isArray(data) ? data : []);
        } catch {
            // Si no hay pedidos o falla la consulta, se mantiene limpio
        }
    }, []);

    useEffect(() => {
        refrescarProductos(false);
        refrescarPedidos();
    }, [refrescarProductos, refrescarPedidos]);

    // FUNCIONES DEL CARRITO

    const agregarAlCarrito = (producto, talla, color, cantidad = 1) => {
        setCarrito((prev) => {
            const indiceExistente = prev.findIndex(
                (item) =>
                    item.productoId === producto.id &&
                    item.talla === talla &&
                    item.color === color
            );

            if (indiceExistente !== -1) {
                const copia = [...prev];
                copia[indiceExistente] = {
                    ...copia[indiceExistente],
                    cantidad: copia[indiceExistente].cantidad + cantidad,
                };
                return copia;
            }

            return [
                ...prev,
                {
                    idItem: `${producto.id}-${talla}-${color}-${Date.now()}`,
                    productoId: producto.id,
                    nombre: producto.nombre,
                    imagen: producto.imagen,
                    precio: Number(producto.precio),
                    talla,
                    color,
                    cantidad,
                },
            ];
        });
    };

    const actualizarCantidadCarrito = (idItem, nuevaCantidad) => {
        if (nuevaCantidad <= 0) {
            eliminarDelCarrito(idItem);
            return;
        }
        setCarrito((prev) =>
            prev.map((item) =>
                item.idItem === idItem ? { ...item, cantidad: nuevaCantidad } : item
            )
        );
    };

    const eliminarDelCarrito = (idItem) => {
        setCarrito((prev) => prev.filter((item) => item.idItem !== idItem));
    };

    const vaciarCarrito = () => setCarrito([]);

    const totalCarrito = carrito.reduce(
        (acum, item) => acum + Number(item.precio) * Number(item.cantidad),
        0
    );

    const cantidadTotalItems = carrito.reduce(
        (acum, item) => acum + Number(item.cantidad),
        0
    );

    // FUNCIONES DE PEDIDOS CON BACKEND (/pedidos)

    const crearPedido = async (datosEntrega) => {
        if (!carrito.length) {
            throw new Error('Tu carrito está vacío.');
        }

        const usuarioIdEfectivo =
            usuarioActual?.id ?? datosEntrega?.usuarioId ?? 1;

        const itemsPayload = carrito.map((item) => ({
            productoId: Number(item.productoId),
            cantidad: Number(item.cantidad),
        }));

        const pedidoCreadoBackend = await pedidosService.crear({
            usuarioId: Number(usuarioIdEfectivo),
            items: itemsPayload,
        });

        await Promise.all([refrescarProductos(false), refrescarPedidos()]);

        const ordenConfirmada = {
            ...pedidoCreadoBackend,
            id: pedidoCreadoBackend?.id
                ? `ORD-${pedidoCreadoBackend.id}`
                : `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
            clienteNombre: datosEntrega.clienteNombre,
            clienteEmail: datosEntrega.clienteEmail,
            telefono: datosEntrega.telefono,
            direccion: datosEntrega.direccion,
            metodoPago: datosEntrega.metodoPago,
            items: carrito,
            total:
                pedidoCreadoBackend?.total !== undefined
                    ? Number(pedidoCreadoBackend.total)
                    : totalCarrito,
            estado: pedidoCreadoBackend?.estado || 'PENDIENTE',
            fecha: new Date().toLocaleDateString('es-BO'),
        };

        vaciarCarrito();
        return ordenConfirmada;
    };

    const cambiarEstadoPedido = async (idPedido, nuevoEstado) => {
        const idNumerico = Number(String(idPedido).replace(/^ORD-/, ''));
        if (!Number.isNaN(idNumerico) && idNumerico > 0) {
            await pedidosService.actualizarEstado(idNumerico, nuevoEstado);
            await Promise.all([refrescarPedidos(), refrescarProductos(false)]);
        }
    };

    // FUNCIONES CRUD DE PRODUCTOS

    const crearProducto = async (nuevoProd) => {
        await productosService.crear({
            nombre: nuevoProd.nombre,
            descripcion: nuevoProd.descripcion || nuevoProd.tela || null,
            categoria: nuevoProd.categoria,
            precio: Number(nuevoProd.precio),
            stock: Number(nuevoProd.stock),
            imagenUrl: nuevoProd.imagenUrl || nuevoProd.imagen || null,
        });
        await refrescarProductos(false);
    };

    const editarProducto = async (id, datosActualizados) => {
        await productosService.actualizar(Number(id), {
            ...datosActualizados,
            precio:
                datosActualizados.precio !== undefined
                    ? Number(datosActualizados.precio)
                    : undefined,
            stock:
                datosActualizados.stock !== undefined
                    ? Number(datosActualizados.stock)
                    : undefined,
        });
        await refrescarProductos(false);
    };

    const alternarEstadoProducto = async (id) => {
        const prod = productos.find((p) => Number(p.id) === Number(id));
        if (prod && !prod.activo) {
            await productosService.restaurar(Number(id));
        } else {
            await productosService.eliminarLogico(Number(id));
        }
        await refrescarProductos(true);
    };

    return (
        <StoreContext.Provider
            value={{
                productos,
                cargandoProductos,
                carrito,
                pedidos,
                totalCarrito,
                cantidadTotalItems,
                refrescarProductos,
                refrescarPedidos,
                agregarAlCarrito,
                actualizarCantidadCarrito,
                eliminarDelCarrito,
                vaciarCarrito,
                crearPedido,
                cambiarEstadoPedido,
                crearProducto,
                editarProducto,
                alternarEstadoProducto,
            }}
        >
            {children}
        </StoreContext.Provider>
    );
}

export const useStore = () => useContext(StoreContext);