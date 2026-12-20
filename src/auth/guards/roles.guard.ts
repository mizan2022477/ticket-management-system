import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Inject,
    Injectable,
  } from '@nestjs/common';
  
  import { Reflector } from '@nestjs/core';
  
  import {
    ROLES_KEY,
  } from '../../common/decorators/roles.decorator.js';
  
  import { UserRole } from '../../common/enums/user-role.enum.js';
  
  import type { AuthenticatedUser } from '../interfaces/authenticated-user.interface.js';
  
  @Injectable()
  export class RolesGuard implements CanActivate {
  
    constructor(
      @Inject(Reflector)
      private readonly reflector: Reflector,
    ) {}
  
    canActivate(context: ExecutionContext): boolean {
  
      const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
        ROLES_KEY,
        [
          context.getHandler(),
          context.getClass(),
        ],
      );
  
      // No role restriction means any authenticated user is allowed.
      if (!requiredRoles || requiredRoles.length === 0) {
        return true;
      }
  
      const request = context
        .switchToHttp()
        .getRequest<{ user?: AuthenticatedUser }>();
  
      const user = request.user;
  
      if (!user) {
        throw new ForbiddenException('User authentication is required');
      }
  
      const hasPermission = requiredRoles.includes(user.role);
  
      if (!hasPermission) {
        throw new ForbiddenException(
          'You do not have permission to access this resource',
        );
      }
  
      return true;
    }
  }