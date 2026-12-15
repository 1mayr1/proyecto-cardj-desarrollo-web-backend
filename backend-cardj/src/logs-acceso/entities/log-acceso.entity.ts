import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  type Relation,
} from 'typeorm';
import type { Usuario } from '../../usuarios/entities/usuario.entity.js';

export enum EventoAcceso {
  INGRESO = 'INGRESO',
  SALIDA = 'SALIDA',
}

@Entity('logs_acceso')
export class LogAcceso {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne('Usuario', 'logsAcceso', {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'usuario_id' })
  usuario: Relation<Usuario> | null;

  @Column({ length: 150 })
  emailUsuario: string;

  @Column({ length: 64 })
  ip: string;

  @Column({
    type: 'enum',
    enum: EventoAcceso,
  })
  evento: EventoAcceso;

  @Column({ length: 255 })
  browser: string;

  @CreateDateColumn()
  fechaHora: Date;
}