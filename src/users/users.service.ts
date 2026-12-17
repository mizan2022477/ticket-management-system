
import {
    Injectable,
    ConflictException,
    NotFoundException,
  } from '@nestjs/common';
  
  import { InjectRepository } from '@nestjs/typeorm';
  import { QueryFailedError, Repository } from 'typeorm';
  
  import * as argon2 from 'argon2';
import { User } from './entities/user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UserRole } from '../common/enums/user-role.enum.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
  

  
  
  @Injectable()
  export class UsersService {
  
    constructor(
      @InjectRepository(User)
      private readonly userRepository: Repository<User>,
    ) {}
  
  
    // Register a new general user
    async create(createUserDto: CreateUserDto) {
  
      const email = createUserDto.email.trim().toLowerCase();
  
      // Check duplicate email
      const existingUser = await this.userRepository.findOneBy({
        email,
      });
  
      if (existingUser) {
        throw new ConflictException('Email already registered');
      }
  
      // Hash password
      const passwordHash = await argon2.hash(
        createUserDto.password,
      );
  
      // Create user entity
      const user = this.userRepository.create({
        fullName: createUserDto.fullName.trim(),
        email,
        passwordHash,
        role: UserRole.USER,
        isActive: true,
      });
  
      // Save user
      let savedUser: User;

        try {
        savedUser = await this.userRepository.save(user);
        } catch (error) {

        if (
            error instanceof QueryFailedError &&
            (error as any).driverError?.code === '23505'
        ) {
            throw new ConflictException('Email already registered');
        }

        throw error;
        }
  
      // Return safe user information
      return this.toPublicUser(savedUser);
    }
  
  
    // Find user by ID
    async findById(id: string) {
  
      const user = await this.userRepository.findOneBy({
        id,
      });
  
      if (!user) {
        throw new NotFoundException('User not found');
      }
  
      return this.toPublicUser(user);
    }
  
  
    // Find user by email
    // Used later by AuthenticationService
    async findByEmail(email: string): Promise<User | null> {
  
    //   return this.userRepository.findOne({
    //     where: {
    //       email: email.trim().toLowerCase(),
    //     },
    //     select: [
    //       'id',
    //       'fullName',
    //       'email',
    //       'passwordHash',
    //       'role',
    //       'isActive',
    //       'createdAt',
    //       'updatedAt',
    //     ],
    //   });
    return null;
    }
  
  
    // Update user profile
    async updateProfile(
      id: string,
      updateUserDto: UpdateUserDto,
    ) {
  
      const user = await this.userRepository.findOneBy({
        id,
      });
  
      if (!user) {
        throw new NotFoundException('User not found');
      }
  
      if (updateUserDto.fullName !== undefined) {
        user.fullName = updateUserDto.fullName.trim();
      }
  
      const updatedUser = await this.userRepository.save(user);
  
      return this.toPublicUser(updatedUser);
    }
  
  
    // Convert entity into safe API response
    private toPublicUser(user: User) {
  
      return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };
    }
  
  }
  