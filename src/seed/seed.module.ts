import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

import { AppModule } from '../app.module.js';
import { User } from '../users/entities/user.entity.js';
import { SeedService } from './seed.service.js';

@Module({
  imports: [
    AppModule,
    ConfigModule,
    TypeOrmModule.forFeature([User]),
  ],
  providers: [SeedService],
})
export class SeedModule {}