import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ToursModule } from './tours/tours.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      cache: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => {
        const isProd = cfg.get('NODE_ENV') === 'production';
        const host = cfg.get<string>('DB_HOST') ?? '127.0.0.1';
        const port = Number(cfg.get<string>('DB_PORT') ?? 5432); // si mapeaste 5433, cámbialo en .env
        const username = cfg.get<string>('DB_USER') ?? 'nestuser';
        const password = cfg.get<string>('DB_PASS') ?? 'nestpass';
        const database = cfg.get<string>('DB_NAME') ?? 'nestdb';
        const ssl =
          cfg.get<string>('DB_SSL') === 'true'
            ? { rejectUnauthorized: false }
            : false;

        return {
          type: 'postgres',
          host,
          port,
          username,
          password,
          database,
          autoLoadEntities: true,
          synchronize: !isProd,        // en prod usar migraciones
          ssl,
          keepConnectionAlive: true,   // útil en start:dev/HMR
          retryAttempts: 10,
          retryDelay: 3000,
          logging: isProd ? ['error', 'warn'] : ['error', 'warn'],
        };
      },
    }),

    ToursModule,
    UsersModule,
    AuthModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
