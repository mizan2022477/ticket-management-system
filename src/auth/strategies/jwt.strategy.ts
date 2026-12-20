
import {
    Injectable,
    UnauthorizedException,
    Inject,
  } from '@nestjs/common';
  
  import { ConfigService } from '@nestjs/config';
  
  import { PassportStrategy } from '@nestjs/passport';
  
  import { ExtractJwt, Strategy } from 'passport-jwt';
  
  import { UsersService } from '../../users/users.service.js';
  
  import { JwtPayload } from '../interfaces/jwt-payload.interface.js';
  
  import { AuthenticatedUser } from '../interfaces/authenticated-user.interface.js';
  
  @Injectable()
  export class JwtStrategy extends PassportStrategy(Strategy) {
  
    constructor(
      @Inject(ConfigService)
      configService: ConfigService,
  
      @Inject(UsersService)
      private readonly usersService: UsersService,
    ) {
  
      const jwtSecret = configService.get<string>('JWT_SECRET');
  
      if (!jwtSecret) {
        throw new Error('JWT_SECRET is not configured');
      }
  
      super({
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  
        ignoreExpiration: false,
  
        secretOrKey: jwtSecret,
      });
    }
  
    async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
  
      try {
  
        const user = await this.usersService.findById(
          payload.sub,
        );
  
        if (!user.isActive) {
          throw new UnauthorizedException(
            'User account is inactive',
          );
        }
  
        return {
          userId: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
        };
  
      } catch (error) {
  
        if (error instanceof UnauthorizedException) {
          throw error;
        }
  
        throw new UnauthorizedException(
          'Invalid or expired authentication token',
        );
      }
    }
  }
  