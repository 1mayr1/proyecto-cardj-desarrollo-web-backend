import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pedido } from './entities/pedido.entity.js';
import { DetallePedido } from './entities/detalle-pedido.entity.js';
import { Producto } from '../productos/entities/producto.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { PedidosService } from './pedidos.service.js';
import { PedidosController } from './pedidos.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Pedido, DetallePedido, Producto, Usuario]),
  ],
  controllers: [PedidosController],
  providers: [PedidosService],
  exports: [PedidosService, TypeOrmModule],
})
export class PedidosModule {}