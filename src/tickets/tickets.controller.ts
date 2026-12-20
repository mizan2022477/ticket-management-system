import {
    Controller,
    Post,
    Get,
    Body,
    Param,
    ParseUUIDPipe,
  } from '@nestjs/common';
  
  import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
  } from '@nestjs/swagger';
  
  import { TicketsService } from './tickets.service.js';
  
  import { CreateTicketDto } from './dto/create-ticket.dto.js';
  
  import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
  
  import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface.js';
  
  @ApiTags('Tickets')
  @ApiBearerAuth()
  @Controller('tickets')
  export class TicketsController {
  
    constructor(
      private readonly ticketsService: TicketsService,
    ) {}
  
    // Create a new ticket.
    @Post()
    @ApiOperation({
      summary: 'Create a new ticket',
    })
    create(
      @Body() createTicketDto: CreateTicketDto,
      @CurrentUser() user: AuthenticatedUser,
    ) {
      return this.ticketsService.create(
        createTicketDto,
        user,
      );
    }
  
    // Retrieve tickets accessible to the logged-in user.
    @Get()
    @ApiOperation({
      summary: 'Retrieve tickets',
    })
    findAll(
      @CurrentUser() user: AuthenticatedUser,
    ) {
      return this.ticketsService.findAll(user);
    }
  
    // Retrieve a ticket by UUID.
    @Get(':id')
    @ApiOperation({
      summary: 'Retrieve a ticket by ID',
    })
    findOne(
      @Param('id', ParseUUIDPipe) id: string,
      @CurrentUser() user: AuthenticatedUser,
    ) {
      return this.ticketsService.findOne(
        id,
        user,
      );
    }
  }