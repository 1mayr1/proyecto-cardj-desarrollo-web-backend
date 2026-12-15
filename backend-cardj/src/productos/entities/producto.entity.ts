import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  type Relation,
} from 'typeorm';
import type { DetallePedido } from '../../pedidos/entities/detalle-pedido.entity.js';

@Entity('productos')
export class Producto {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  tela: string | null;

  @Column({ length: 80 })
  categoria: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio: number;

  @Column({ default: 0 })
  stock: number;

  @Column({ type: 'boolean', default: false })
  esNovedad: boolean;

  @Column({ type: 'simple-json', nullable: true })
  tallas: string[] | null;

  @Column({ type: 'simple-json', nullable: true })
  colores: string[] | null;

  @Column({ type: 'longtext', nullable: true })
  imagenUrl: string | null;

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn()
  creadoEn: Date;

  @UpdateDateColumn()
  actualizadoEn: Date;

  @OneToMany('DetallePedido', 'producto')
  detallesPedido: Relation<DetallePedido>[];
}