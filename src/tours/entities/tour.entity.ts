import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('tours')
export class Tour {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  nombre: string;

  @Column({ length: 120 })
  destino: string;

  @Column({ type: 'text', nullable: true })
  descripcion?: string;

  @Column('decimal', { precision: 10, scale: 2 })
  precio: string; // string para precisión con decimal

  @Column({ type: 'date' })
  fecha_inicio: string; // YYYY-MM-DD
}
