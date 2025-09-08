import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

@Injectable()
export class SeederService {
  private readonly logger = new Logger(SeederService.name);
  constructor(private users: UsersService, private cfg: ConfigService) {}

  async seedAdmin() {
    const nombre = this.cfg.get('ADMIN_NAME') || 'Admin';
    const email = this.cfg.get('ADMIN_EMAIL') || 'admin@example.com';
    const password = this.cfg.get('ADMIN_PASSWORD') || 'Admin123!';

    const existing = await this.users.findByEmail(email);
    if (!existing) {
      await this.users.createUser({ nombre, email, password, roles: ['admin'] });
      this.logger.log(`Admin creado: ${email}`);
    } else {
      this.logger.log(`Admin existente: ${email}`);
    }
  }
}
