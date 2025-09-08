import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

type RegisterDto = { nombre: string; email: string; password: string };
type LoginDto = { email: string; password: string };
type RegisterResponse = { id: string; nombre: string; email: string; roles: string[] };
type LoginResponse = { access_token: string };

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(private users: UsersService, private jwt: JwtService) {}

  /**
   * Extrae roles de forma robusta:
   * - user.roles: string[]                -> los devuelve (filtrando vacíos)
   * - user.roles: { name: string }[]      -> mapea a name[]
   * - user.role : string | { name: string } -> devuelve [name]
   * - sin roles                            -> []
   */
  private extractRoles(user: any): string[] {
    if (!user) return [];

    // Caso: user.roles (array)
    const roles = (user as any).roles;
    if (Array.isArray(roles)) {
      if (roles.length === 0) return [];
      if (typeof roles[0] === 'string') {
        return (roles as unknown[]).filter(
          (r): r is string => typeof r === 'string' && r.length > 0,
        );
      }
      // array de objetos con posible name
      return (roles as any[])
        .map((r) => r?.name)
        .filter((n: unknown): n is string => typeof n === 'string' && n.length > 0);
    }

    // Caso: user.role (singular)
    const role = (user as any).role;
    if (typeof role === 'string' && role.length > 0) return [role];
    if (role && typeof role === 'object' && typeof role.name === 'string' && role.name.length > 0) {
      return [role.name];
    }

    return [];
  }

  /**
   * Registro:
   * - Normaliza email/nombre.
   * - Valida duplicado.
   * - NO pasa 'roles' a createUser (la entidad/servicio puede no manejarlo).
   * - Devuelve datos públicos (sin token).
   * - La entidad User hashea la contraseña en @BeforeInsert.
   */
  async register(dto: RegisterDto): Promise<RegisterResponse> {
    const email = (dto.email ?? '').toString().trim().toLowerCase();
    const nombre = (dto.nombre ?? '').toString().trim();
    const password = (dto.password ?? '').toString();

    if (!email) throw new BadRequestException('Email requerido');
    if (!nombre) throw new BadRequestException('Nombre requerido');
    if (!password) throw new BadRequestException('Password requerido');

    const exists = await this.users.findByEmail(email);
    if (exists) throw new ConflictException('Email ya registrado');

    try {
      const user = await this.users.createUser({
        nombre,
        email,
        password, // ← la entidad lo hashea
        roles: ['editor'],  // 👈 aquí agregas el rol por defecto
      });

      return {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        roles: this.extractRoles(user),
      };
    } catch (e: any) {
      // índice único en email (por si se coló una condición de carrera)
      if (e?.code === '23505') throw new ConflictException('Email ya registrado');
      this.logger.error('Error en register', e?.stack || e);
      throw e;
    }
  }

  /**
   * Login:
   * - Normaliza email.
   * - Delegado a UsersService.validateUser (usa bcrypt.compare y addSelect('password')).
   * - Firma JWT con sub, email y roles normalizados.
   */
  async login(dto: LoginDto): Promise<LoginResponse> {
    const email = (dto.email ?? '').toString().trim().toLowerCase();
    const password = (dto.password ?? '').toString();

    if (!email || !password) throw new UnauthorizedException('Credenciales inválidas');

    const user = await this.users.validateUser(email, password);
    if (!user) throw new UnauthorizedException('Credenciales inválidas');

    const payload = {
      sub: user.id,
      email: user.email,
      roles: this.extractRoles(user),
    };

    return { access_token: await this.jwt.signAsync(payload) };
  }
}
