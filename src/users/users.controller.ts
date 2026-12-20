
import {
    Controller,
    Post,
    Body,
    HttpCode,
    HttpStatus,
  } from '@nestjs/common';
  
  import {
    ApiTags,
    ApiOperation,
    ApiCreatedResponse,
    ApiBadRequestResponse,
    ApiConflictResponse,
  } from '@nestjs/swagger';
  
  import { UsersService } from './users.service.js';
  import { CreateUserDto } from './dto/create-user.dto.js';
import { Public } from '../common/decorators/public.decorator.js';
  
  
  @ApiTags('Users')
  @Controller('users')
  export class UsersController {
  
    constructor(
      private readonly usersService: UsersService,
    ) {}
  
  
    @Public()
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
      summary: 'Register a new user',
    })
    @ApiCreatedResponse({
      description: 'User registered successfully',
    })
    @ApiBadRequestResponse({
      description: 'Invalid request data',
    })
    @ApiConflictResponse({
      description: 'Email already registered',
    })
    async create(
      @Body() createUserDto: CreateUserDto,
    ) {
  
      return this.usersService.create(createUserDto);
    }
  
  }
  