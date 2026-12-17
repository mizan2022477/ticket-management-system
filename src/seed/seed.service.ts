
import {
    Injectable,
    Logger,
    ConflictException,
    Inject,
  } from '@nestjs/common';
  
  import { ConfigService } from '@nestjs/config';
  import { InjectRepository } from '@nestjs/typeorm';
  import { Repository } from 'typeorm';
  
  import * as argon2 from 'argon2';
  
  import { User } from '../users/entities/user.entity.js';
  import { UserRole } from '../common/enums/user-role.enum.js';
  
  @Injectable()
  export class SeedService {
  
    private readonly logger = new Logger(SeedService.name);
  
    constructor(
      @InjectRepository(User)
      private readonly userRepository: Repository<User>,
  
      @Inject(ConfigService)
      private readonly configService: ConfigService,
    ) {}
  
  
    async seedAdmin(): Promise<void> {
  
      const fullName = this.configService.get<string>(
        'ADMIN_FULL_NAME',
      );
  
      const email = this.configService.get<string>(
        'ADMIN_EMAIL',
      );
  
      const password = this.configService.get<string>(
        'ADMIN_PASSWORD',
      );
  
      // Validate seed configuration
      if (!fullName || !email || !password) {
        throw new Error(
          'Admin seed configuration is missing from .env',
        );
      }
  
      const normalizedEmail = email.trim().toLowerCase();
  
      // Check whether admin already exists
      const existingUser = await this.userRepository.findOneBy({
        email: normalizedEmail,
      });
  
      if (existingUser) {
  
        if (existingUser.role !== UserRole.ADMIN) {
          throw new ConflictException(
            'Configured admin email already belongs to a non-admin user',
          );
        }
  
        this.logger.log('Admin account already exists. Skipping seed.');
  
        return;
      }
  
      // Hash admin password
      const passwordHash = await argon2.hash(password);
  
      // Create admin entity
      const admin = this.userRepository.create({
  
        fullName: fullName.trim(),
  
        email: normalizedEmail,
  
        passwordHash,
  
        role: UserRole.ADMIN,
  
        isActive: true,
  
      });
  
      // Save admin
      await this.userRepository.save(admin);
  
      this.logger.log('Initial admin account created successfully.');
    }
  }
  