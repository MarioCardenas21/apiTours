// src/users/users.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { User } from './user.entity';
import { Role } from './role.entity';
import * as bcrypt from 'bcryptjs';

type CreateUserInput = {
  nombre: string;
  email: string;
  password: string;         // en claro; la entidad puede hashearlo en @BeforeInsert
  roles?: (string | Role)[]; // opcional: nombres o entidades
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
  ) {}

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  /**
   * Crea usuario y, si se proporcionan, asigna roles.
   * - Normaliza email a minúsculas.
   * - Si tu entidad User hashea en @BeforeInsert, no se re-hashea aquí.
   *   Si NO tienes ese hook, descomenta el hash con bcrypt que ves abajo.
   */
  async createUser(data: CreateUserInput) {
    const email = data.email.trim().toLowerCase();

    // Si tu User.entity NO hashea en @BeforeInsert/@BeforeUpdate, descomenta:
    // const hashed = await bcrypt.hash(data.password, 10);

    const user = this.repo.create({
      nombre: data.nombre,
      email,
      password: data.password, // si usas hook en la entidad; si no, usa 'hashed'
    });

    // Resolver y asignar roles opcionales
    if (data.roles && data.roles.length) {
      const names = data.roles
        .map((r) => (typeof r === 'string' ? r : r?.name))
        .filter((n): n is string => typeof n === 'string' && n.length > 0);

      if (names.length) {
        const found = await this.roleRepo.find({ where: { name: In(names) } });
        const foundNames = new Set(found.map((r) => r.name));

        const toCreate = names
          .filter((n) => !foundNames.has(n))
          .map((name) => this.roleRepo.create({ name }));

        const created = toCreate.length ? await this.roleRepo.save(toCreate) : [];
        user.roles = [...found, ...created];
      }
    }

    return this.repo.save(user);
  }

  /**
   * Valida credenciales (email normalizado + bcrypt.compare).
   * OJO: password tiene select:false en la entidad, por eso addSelect.
   */
  async validateUser(email: string, password: string) {
    const user = await this.repo
      .createQueryBuilder('u')
      .addSelect('u.password')           // ← imprescindible por select:false
      .leftJoinAndSelect('u.roles', 'r') // para incluir roles en el JWT
      .where('u.email = :email', { email: email.trim().toLowerCase() })
      .getOne();

    if (!user) return null;

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return null;

    return user;
    }
}
