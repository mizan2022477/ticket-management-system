
import {
    Injectable,
    UnauthorizedException,
    Inject,
  } from '@nestjs/common';
  
  import { JwtService } from '@nestjs/jwt';
  
  import * as argon2 from 'argon2';
  
  import { UsersService } from '../users/users.service.js';
  import { LoginDto } from './dto/login.dto.js';
  import { JwtPayload } from './interfaces/jwt-payload.interface.js';
  
  @Injectable()
  export class AuthService {
  
    constructor(
      @Inject(UsersService)
      private readonly usersService: UsersService,
  
      @Inject(JwtService)
      private readonly jwtService: JwtService,
    ) {}
  
    async login(loginDto: LoginDto) {
  
      // Find user by email
      const user = await this.usersService.findByEmail(
        loginDto.email,
      );
  
      // Verify user existence and account status
      if (!user || !user.isActive) {
        throw new UnauthorizedException(
          'Invalid email or password',
        );
      }
  
      // Verify password using Argon2
      const isPasswordValid = await argon2.verify(
        user.passwordHash,
        loginDto.password,
      );
  
      if (!isPasswordValid) {
        throw new UnauthorizedException(
          'Invalid email or password',
        );
      }
  
      // Generate JWT payload
      const payload: JwtPayload = {
        sub: user.id,
      };
  
      // Generate access token
      const accessToken = await this.jwtService.signAsync(
        payload,
      );
  
      // Return authenticated user information
      return {
        accessToken,
        tokenType: 'Bearer',
        expiresIn: 900,
  
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
        },
      };
    }
  }
  