import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Pedido, EstadoPedido } from './entities/pedido.entity.js';
import { DetallePedido } from './entities/detalle-pedido.entity.js';
import { Producto } from '../productos/entities/producto.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { CreatePedidoDto } from './dto/create-pedido.dto.js';
import { UpdateEstadoPedidoDto } from './dto/update-estado-pedido.dto.js';

@Injectable()
export class PedidosService {
  constructor(
    @InjectRepository(Pedido)
    private readonly pedidoRepository: Repository<Pedido>,
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createPedidoDto: CreatePedidoDto, usuarioIdDesdeToken?: number) {
    const usuarioIdEfectivo = usuarioIdDesdeToken ?? createPedidoDto.usuarioId;

    if (!usuarioIdEfectivo) {
      throw new BadRequestException(
        'Debes indicar usuarioId o autenticarte con un token JWT',
      );
    }

    return await this.dataSource.transaction(async (manager) => {
      const usuario = await manager.findOne(Usuario, {
        where: { id: usuarioIdEfectivo },
      });

      if (!usuario || !usuario.activo) {
        throw new NotFoundException(
          `Usuario #${usuarioIdEfectivo} no encontrado o inactivo`,
        );
      }

      let total = 0;
      const detallesParaGuardar: DetallePedido[] = [];

      for (const item of createPedidoDto.items) {
        const producto = await manager.findOne(Producto, {
          where: { id: item.productoId },
        });

        if (!producto || !producto.activo) {
          throw new NotFoundException(
            `Producto #${item.productoId} no disponible o inactivo`,
          );
        }

        if (producto.stock < item.cantidad) {
          throw new BadRequestException(
            `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}, solicitado: ${item.cantidad}`,
          );
        }

        const precioUnitario = Number(producto.precio);
        const subtotal = Number((precioUnitario * item.cantidad).toFixed(2));
        total = Number((total + subtotal).toFixed(2));

        producto.stock -= item.cantidad;
        await manager.save(Producto, producto);

        const detalle = manager.create(DetallePedido, {
          producto,
          cantidad: item.cantidad,
          precioUnitario,
        });
        detallesParaGuardar.push(detalle);
      }

      const pedido = manager.create(Pedido, {
        usuario,
        total,
        estado: EstadoPedido.PENDIENTE,
        detalles: detallesParaGuardar,
      });

      return await manager.save(Pedido, pedido);
    });
  }

  async findAll(): Promise<Pedido[]> {
    return await this.pedidoRepository.find({
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Pedido> {
    const pedido = await this.pedidoRepository.findOne({
      where: { id },
    });

    if (!pedido) {
      throw new NotFoundException(`Pedido #${id} no encontrado`);
    }

    return pedido;
  }

  async updateEstado(id: number, updateEstadoDto: UpdateEstadoPedidoDto): Promise<Pedido> {
    return await this.dataSource.transaction(async (manager) => {
      const pedido = await manager.findOne(Pedido, {
        where: { id },
        relations: {
          detalles: {
            producto: true,
          },
        },
      });

      if (!pedido) {
        throw new NotFoundException(`Pedido #${id} no encontrado`);
      }

      const estadoAnterior = pedido.estado;
      const nuevoEstado = updateEstadoDto.estado;

      // Si se cancela un pedido que no estaba cancelado, reponer stock
      if (
        nuevoEstado === EstadoPedido.CANCELADO &&
        estadoAnterior !== EstadoPedido.CANCELADO &&
        pedido.detalles
      ) {
        for (const detalle of pedido.detalles) {
          const productoRel = detalle.producto as Producto | null;
          if (productoRel) {
            productoRel.stock += detalle.cantidad;
            await manager.save(Producto, productoRel);
          }
        }
      }

      pedido.estado = nuevoEstado;
      return await manager.save(Pedido, pedido);
    });
  }
}