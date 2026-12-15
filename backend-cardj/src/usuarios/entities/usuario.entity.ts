import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  type Relation,
} from 'typeorm';
import type { Pedido } from '../../pedidos/entities/pedido.entity.js';
import type { LogAcceso } from '../../logs-acceso/entities/log-acceso.entity.js';

export enum RolUsuario {
  ADMIN = 'ADMIN',
  CLIENTE = 'CLIENTE',
}

export enum FortalezaPassword {
  DEBIL = 'DEBIL',
  INTERMEDIA = 'INTERMEDIA',
  FUERTE = 'FUERTE',
}

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  nombre: string;

  @Column({ length: 150, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  telefono: string | null;

  @Column()
  passwordHash: string;

  @Column({
    type: 'enum',
    enum: RolUsuario,
    default: RolUsuario.CLIENTE,
  })
  rol: RolUsuario;

  @Column({
    type: 'enum',
    enum: FortalezaPassword,
    default: FortalezaPassword.INTERMEDIA,
  })
  fortalezaPassword: FortalezaPassword;

  @Column({ default: 0 })
  intentosFallidos: number;

  @Column({ type: 'datetime', nullable: true })
  bloqueadoHasta: Date | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  codigoRecuperacion: string | null;

  @Column({ type: 'datetime', nullable: true })
  expiracionRecuperacion: Date | null;

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn()
  creadoEn: Date;

  @UpdateDateColumn()
  actualizadoEn: Date;

  @OneToMany('Pedido', 'usuario')
  pedidos: Relation<Pedido>[];

  @OneToMany('LogAcceso', 'usuario')
  logsAcceso: Relation<LogAcceso>[];
}