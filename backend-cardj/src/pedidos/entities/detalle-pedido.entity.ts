import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  type Relation,
} from 'typeorm';
import type { Pedido } from './pedido.entity.js';
import type { Producto } from '../../productos/entities/producto.entity.js';

@Entity('detalle_pedido')
export class DetallePedido {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne('Pedido', 'detalles', {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'pedido_id' })
  pedido: Relation<Pedido>;

  @ManyToOne('Producto', 'detallesPedido', {
    eager: true,
  })
  @JoinColumn({ name: 'producto_id' })
  producto: Relation<Producto>;

  @Column()
  cantidad: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precioUnitario: number;
}