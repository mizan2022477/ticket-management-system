import {
    Controller,
    Post,
    Get,
    Patch,
    Body,
    Param,
    Query,
    ParseUUIDPipe,
  } from '@nestjs/common';
  
  import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
  } from '@nestjs/swagger';
  
  import { TicketsService } from './tickets.service.js';
  
  import { CreateTicketDto } from './dto/create-ticket.dto.js';
  import { UpdateTicketDto } from './dto/update-ticket.dto.js';
  import { TicketQueryDto } from './dto/ticket-query.dto.js';
  
  import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
  import { Roles } from '../common/decorators/roles.decorator.js';
  import { UserRole } from '../common/enums/user-role.enum.js';
  
  import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface.js';
  
  @ApiTags('Tickets')
  @ApiBearerAuth()
  @Controller('tickets')
  export class TicketsController {
  
    constructor(
      private readonly ticketsService: TicketsService,
    ) {}
  
    // --------------------------------------------------
    // CREATE TICKET
    // --------------------------------------------------
  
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
  
    // --------------------------------------------------
    // FIND ALL TICKETS
    // --------------------------------------------------
  
    @Get()
    @ApiOperation({
      summary: 'Search, filter and retrieve tickets',
    })
    findAll(
      @Query() queryDto: TicketQueryDto,
      @CurrentUser() user: AuthenticatedUser,
    ) {
      return this.ticketsService.findAll(
        queryDto,
        user,
      );
    }
  
    // --------------------------------------------------
    // FIND TICKET BY UUID
    // --------------------------------------------------
  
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
  
    // --------------------------------------------------
    // UPDATE TICKET
    // --------------------------------------------------
  
    @Patch(':id')
    @ApiOperation({
      summary: 'Update an OPEN ticket',
    })
    update(
      @Param('id', ParseUUIDPipe) id: string,
      @Body() updateTicketDto: UpdateTicketDto,
      @CurrentUser() user: AuthenticatedUser,
    ) {
      return this.ticketsService.update(
        id,
        updateTicketDto,
        user,
      );
    }
  
    // --------------------------------------------------
    // SOLVE TICKET - STAFF ONLY
    // --------------------------------------------------
  
    @Patch(':id/solve')
    @Roles(UserRole.STAFF)
    @ApiOperation({
      summary: 'Solve an OPEN ticket (STAFF only)',
    })
    solveTicket(
      @Param('id', ParseUUIDPipe) id: string,
      @CurrentUser() user: AuthenticatedUser,
    ) {
      return this.ticketsService.solveTicket(
        id,
        user,
      );
    }
  
    // --------------------------------------------------
    // CLOSE TICKET - ADMIN ONLY
    // --------------------------------------------------
  
    @Patch(':id/close')
    @Roles(UserRole.ADMIN)
    @ApiOperation({
      summary: 'Close a SOLVED ticket (ADMIN only)',
    })
    closeTicket(
      @Param('id', ParseUUIDPipe) id: string,
      @CurrentUser() user: AuthenticatedUser,
    ) {
      return this.ticketsService.closeTicket(
        id,
        user,
      );
    }
  }