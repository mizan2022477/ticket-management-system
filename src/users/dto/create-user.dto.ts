
import {
    IsEmail,
    IsNotEmpty,
    IsString,
    Length,
    Matches,
    MaxLength,
  } from 'class-validator';
  
  import { ApiProperty } from '@nestjs/swagger';
  
  export class CreateUserDto {
  
    @ApiProperty({
      example: 'Md. Mizanur Rahman',
      description: 'Full name of the user',
    })
    @IsString()
    @IsNotEmpty()
    @Length(3, 150)
    fullName: string;
  
  
    @ApiProperty({
      example: 'user@example.com',
      description: 'Unique email address',
    })
    @IsEmail()
    @MaxLength(254)
    email: string;
  
  
    @ApiProperty({
      example: 'Strong@123',
      description: 'Password containing uppercase, lowercase, number and special character',
    })
    @IsString()
    @Length(8, 128)
    @Matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/,
      {
        message:
          'Password must contain uppercase, lowercase, number and special character',
      },
    )
    password: string;
  }
  