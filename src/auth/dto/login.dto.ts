
import {
    IsEmail,
    IsNotEmpty,
    IsString,
    MaxLength,
  } from 'class-validator';
  
  import { ApiProperty } from '@nestjs/swagger';
  
  export class LoginDto {
  
    @ApiProperty({
      example: 'admin@example.com',
      description: 'Registered email address',
    })
    @IsEmail()
    @IsNotEmpty()
    email!: string;
  
    @ApiProperty({
      example: 'Admin@12345',
      description: 'Account password',
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(128)
    password!: string;
  }
  