import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import * as bcrypt from 'bcryptjs'; // ← usa bcryptjs (JS puro)
import { Role } from './role.entity';

function isBcryptHash(value: string): boolean {
  // bcrypt: $2a$ / $2b$ / $2y$, 60 chars
  return typeof value === 'string' && /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(value);
}

@Entity('users')
@Unique(['email'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  nombre: string;

  @Column({ length: 160 })
  email: string;

  // Oculto por defecto en selects; ¡no olvides añadirlo explícitamente al validar!
  @Column({ select: false, type: 'varchar', length: 100 })
  password: string;

  @ManyToMany(() => Role, (role) => role.users, {
    cascade: ['insert', 'update'],
    eager: true,
  })
  @JoinTable({
    name: 'users_roles',
    joinColumn: { name: 'user_id' },
    inverseJoinColumn: { name: 'role_id' },
  })
  roles: Role[];

  @BeforeInsert()
  @BeforeUpdate()
  async normalizeAndHash() {
    // normaliza email
    if (this.email) {
      this.email = this.email.trim().toLowerCase();
    }

    // hashea solo si no parece ya un hash
    if (this.password && !isBcryptHash(this.password)) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }
}
