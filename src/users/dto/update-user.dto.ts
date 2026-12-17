
import {
    IsNotEmpty,
    IsOptional,
    IsString,
    Length,
  } from 'class-validator';
  
  import { ApiPropertyOptional } from '@nestjs/swagger';
  
  export class UpdateUserDto {
  
    @ApiPropertyOptional({
      example: 'Md. Mizanur Rahman',
      description: 'Updated full name',
    })
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @Length(3, 150)
    fullName?: string;
  }
  