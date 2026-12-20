
import {
    Controller,
    Post,
    Get,
    Body,
    UseGuards,
    HttpCode,
    HttpStatus,
  } from '@nestjs/common';
  
  import {
    ApiTags,
    ApiOperation,
    ApiBearerAuth,
    ApiUnauthorizedResponse,
    ApiOkResponse,
  } from '@nestjs/swagger';
  
  import { AuthService } from './auth.service.js';
  
  import { LoginDto } from './dto/login.dto.js';
  
  import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
  
  import { CurrentUser } from './decorators/current-user.decorator.js';
import type { AuthenticatedUser } from './interfaces/authenticated-user.interface.js';
import { Public } from '../common/decorators/public.decorator.js';
  
  
  @ApiTags('Authentication')
  @Controller('auth')
  export class AuthController {
  
    constructor(
      private readonly authService: AuthService,
    ) {}
  
    @Public()
    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
      summary: 'Authenticate user and generate JWT',
    })
    @ApiOkResponse({
      description: 'Login successful',
    })
    @ApiUnauthorizedResponse({
      description: 'Invalid email or password',
    })
    async login(@Body() loginDto: LoginDto) {
  
      return this.authService.login(loginDto);
    }
  
    @Get('me')
    @ApiBearerAuth()
    @ApiOperation({
      summary: 'Get currently authenticated user',
    })
    async getProfile(
      @CurrentUser() user: AuthenticatedUser,
    ) {
  
      return {
        user,
      };
    }
  }
  