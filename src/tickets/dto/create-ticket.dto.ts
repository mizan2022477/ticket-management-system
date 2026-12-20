import {
    IsEnum,
    IsNotEmpty,
    IsString,
    MaxLength,
  } from 'class-validator';
  
  import { ApiProperty } from '@nestjs/swagger';
  
  import { TicketPriority } from '../../common/enums/ticket-priority.enum.js';
  
  export class CreateTicketDto {
  
    @ApiProperty({
      example: 'Unable to access the application',
      description: 'Ticket subject',
      maxLength: 200,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    subject: string;
  
    @ApiProperty({
      example: 'I am unable to log in to the application.',
      description: 'Detailed ticket description',
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(5000)
    description: string;
  
    @ApiProperty({
      enum: TicketPriority,
      example: TicketPriority.MEDIUM,
    })
    @IsEnum(TicketPriority)
    priority: TicketPriority;
  }