import {
    Injectable,
    ForbiddenException,
    NotFoundException,
  } from '@nestjs/common';
  
  import { InjectRepository } from '@nestjs/typeorm';
  import { Repository } from 'typeorm';
  
  import { Ticket } from './entities/ticket.entity.js';
  
  import { CreateTicketDto } from './dto/create-ticket.dto.js';
  
  import { TicketStatus } from '../common/enums/ticket-status.enum.js';
  import { UserRole } from '../common/enums/user-role.enum.js';
  
  import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface.js';
  
  @Injectable()
  export class TicketsService {
  
    constructor(
      @InjectRepository(Ticket)
      private readonly ticketRepository: Repository<Ticket>,
    ) {}
  
    // Create a new ticket.
    async create(
      createTicketDto: CreateTicketDto,
      user: AuthenticatedUser,
    ) {
  
      const ticket = this.ticketRepository.create({
        subject: createTicketDto.subject,
        description: createTicketDto.description,
        priority: createTicketDto.priority,
        status: TicketStatus.OPEN,
  
        // Ownership comes from the authenticated JWT user.
        createdBy: {
          id: user.userId,
        },
      });
  
      const savedTicket = await this.ticketRepository.save(ticket);
  
      // Reload the ticket with its creator relationship.
      return this.findOne(savedTicket.id, user);
    }
  
    // Retrieve tickets according to the user's role.
    async findAll(user: AuthenticatedUser) {
  
      const query = this.ticketRepository
        .createQueryBuilder('ticket')
        .leftJoinAndSelect('ticket.createdBy', 'createdBy')
        .orderBy('ticket.createdAt', 'DESC');
  
      // ADMIN and STAFF can view all tickets.
      // USER can view only their own tickets.
      if (user.role === UserRole.USER) {
        query.andWhere(
          'createdBy.id = :userId',
          { userId: user.userId },
        );
      }
  
      const tickets = await query.getMany();
  
      return tickets.map((ticket) => this.toResponse(ticket));
    }
  
    // Retrieve a ticket by UUID.
    async findOne(
      id: string,
      user: AuthenticatedUser,
    ) {
  
      const ticket = await this.ticketRepository.findOne({
        where: { id },
        relations: {
          createdBy: true,
        },
      });
  
      if (!ticket) {
        throw new NotFoundException('Ticket not found');
      }
  
      // USER can access only their own ticket.
      if (
        user.role === UserRole.USER &&
        ticket.createdBy.id !== user.userId
      ) {
        throw new ForbiddenException(
          'You cannot access another user ticket',
        );
      }
  
      return this.toResponse(ticket);
    }
  
    // Control which ticket information is returned to clients.
    private toResponse(ticket: Ticket) {
  
      return {
        id: ticket.id,
        subject: ticket.subject,
        description: ticket.description,
        priority: ticket.priority,
        status: ticket.status,
  
        createdBy: {
          id: ticket.createdBy.id,
          fullName: ticket.createdBy.fullName,
          email: ticket.createdBy.email,
        },
  
        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt,
      };
    }
  }