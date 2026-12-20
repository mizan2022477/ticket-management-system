import {
    Injectable,
    ForbiddenException,
    NotFoundException,
    BadRequestException,
    ConflictException,
  } from '@nestjs/common';
  
  import { InjectRepository } from '@nestjs/typeorm';
  import {
    Repository,
    Brackets,
  } from 'typeorm';
  
  import { Ticket } from './entities/ticket.entity.js';
  
  import { CreateTicketDto } from './dto/create-ticket.dto.js';
  import { UpdateTicketDto } from './dto/update-ticket.dto.js';
  
  import { TicketStatus } from './enums/ticket-status.enum.js';
  import { UserRole } from '../common/enums/user-role.enum.js';
  
  import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface.js';
import { TicketQueryDto } from './dto/ticket-query.dto.js';
  
  @Injectable()
  export class TicketsService {
  
    constructor(
      @InjectRepository(Ticket)
      private readonly ticketRepository: Repository<Ticket>,
    ) {}
  
    // --------------------------------------------------
    // CREATE TICKET
    // --------------------------------------------------
  
    async create(
      createTicketDto: CreateTicketDto,
      user: AuthenticatedUser,
    ) {
  
      const ticket = this.ticketRepository.create({
        subject: createTicketDto.subject,
        description: createTicketDto.description,
        priority: createTicketDto.priority,
        status: TicketStatus.OPEN,
        createdBy: {
          id: user.userId,
        },
      });
  
      const savedTicket = await this.ticketRepository.save(ticket);
  
      return this.findOne(savedTicket.id, user);
    }
  
    // --------------------------------------------------
    // FIND ALL TICKETS WITH SEARCH, FILTER AND PAGINATION
    // --------------------------------------------------
  
    async findAll(
      queryDto: TicketQueryDto,
      user: AuthenticatedUser,
    ) {
  
      const {
        page,
        limit,
        search,
        status,
        priority,
        createdById,
        sortBy,
        sortOrder,
      } = queryDto;
  
      const query = this.ticketRepository
        .createQueryBuilder('ticket')
        .leftJoinAndSelect('ticket.createdBy', 'createdBy');
  
      // USER can only retrieve their own tickets.
      if (user.role === UserRole.USER) {
  
        query.andWhere(
          'createdBy.id = :userId',
          { userId: user.userId },
        );
  
      } else if (createdById) {
  
        query.andWhere(
          'createdBy.id = :createdById',
          { createdById },
        );
      }
  
      // Search in subject and description.
      if (search) {
  
        query.andWhere(
          new Brackets((qb) => {
            qb.where(
              'ticket.subject ILIKE :search',
              { search: `%${search}%` },
            ).orWhere(
              'ticket.description ILIKE :search',
              { search: `%${search}%` },
            );
          }),
        );
      }
  
      // Filter by ticket status.
      if (status) {
        query.andWhere(
          'ticket.status = :status',
          { status },
        );
      }
  
      // Filter by ticket priority.
      if (priority) {
        query.andWhere(
          'ticket.priority = :priority',
          { priority },
        );
      }
  
      // Safe sorting using an approved column map.
      const sortColumns: Record<string, string> = {
        createdAt: 'ticket.createdAt',
        updatedAt: 'ticket.updatedAt',
        subject: 'ticket.subject',
        priority: 'ticket.priority',
        status: 'ticket.status',
      };
  
      query.orderBy(
        sortColumns[sortBy] ?? 'ticket.createdAt',
        sortOrder,
      );
  
      // Pagination.
      const skip = (page - 1) * limit;
  
      query.skip(skip).take(limit);
  
      const [tickets, total] = await query.getManyAndCount();
  
      return {
        items: tickets.map((ticket) => this.toResponse(ticket)),
  
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page * limit < total,
          hasPreviousPage: page > 1,
        },
      };
    }
  
    // --------------------------------------------------
    // FIND TICKET BY UUID
    // --------------------------------------------------
  
    async findOne(
      id: string,
      user: AuthenticatedUser,
    ) {
  
      const ticket = await this.getTicketEntity(id);
  
      this.assertCanViewTicket(ticket, user);
  
      return this.toResponse(ticket);
    }
  
    // --------------------------------------------------
    // UPDATE TICKET
    // --------------------------------------------------
  
    async update(
      id: string,
      updateTicketDto: UpdateTicketDto,
      user: AuthenticatedUser,
    ) {
  
      const ticket = await this.getTicketEntity(id);
  
      this.assertCanUpdateTicket(ticket, user);
  
      if (Object.keys(updateTicketDto).length === 0) {
        throw new BadRequestException(
          'At least one field must be provided for update',
        );
      }
  
      Object.assign(ticket, updateTicketDto);
  
      await this.ticketRepository.save(ticket);
  
      return this.findOne(id, user);
    }
  
    // --------------------------------------------------
    // SOLVE TICKET - STAFF ONLY
    // --------------------------------------------------
  
    async solveTicket(
      id: string,
      user: AuthenticatedUser,
    ) {
  
      if (user.role !== UserRole.STAFF) {
        throw new ForbiddenException(
          'Only STAFF can solve tickets',
        );
      }
  
      const ticket = await this.getTicketEntity(id);
  
      if (ticket.status !== TicketStatus.OPEN) {
        throw new ConflictException(
          `Only OPEN tickets can be solved. Current status: ${ticket.status}`,
        );
      }
  
      ticket.status = TicketStatus.SOLVED;
  
      await this.ticketRepository.save(ticket);
  
      return this.findOne(id, user);
    }
  
    // --------------------------------------------------
    // CLOSE TICKET - ADMIN ONLY
    // --------------------------------------------------
  
    async closeTicket(
      id: string,
      user: AuthenticatedUser,
    ) {
  
      if (user.role !== UserRole.ADMIN) {
        throw new ForbiddenException(
          'Only ADMIN can close tickets',
        );
      }
  
      const ticket = await this.getTicketEntity(id);
  
      if (ticket.status !== TicketStatus.SOLVED) {
        throw new ConflictException(
          `Only SOLVED tickets can be closed. Current status: ${ticket.status}`,
        );
      }
  
      ticket.status = TicketStatus.CLOSED;
  
      await this.ticketRepository.save(ticket);
  
      return this.findOne(id, user);
    }
  
    // --------------------------------------------------
    // PRIVATE HELPER: LOAD TICKET WITH CREATOR
    // --------------------------------------------------
  
    private async getTicketEntity(id: string): Promise<Ticket> {
  
      const ticket = await this.ticketRepository.findOne({
        where: { id },
        relations: {
          createdBy: true,
        },
      });
  
      if (!ticket) {
        throw new NotFoundException('Ticket not found');
      }
  
      return ticket;
    }
  
    // --------------------------------------------------
    // PRIVATE HELPER: VIEW PERMISSION
    // --------------------------------------------------
  
    private assertCanViewTicket(
      ticket: Ticket,
      user: AuthenticatedUser,
    ): void {
  
      if (
        user.role === UserRole.ADMIN ||
        user.role === UserRole.STAFF
      ) {
        return;
      }
  
      if (ticket.createdBy.id !== user.userId) {
        throw new ForbiddenException(
          'You cannot access another user ticket',
        );
      }
    }
  
    // --------------------------------------------------
    // PRIVATE HELPER: UPDATE PERMISSION
    // --------------------------------------------------
  
    private assertCanUpdateTicket(
      ticket: Ticket,
      user: AuthenticatedUser,
    ): void {
  
      if (user.role === UserRole.ADMIN) {
        throw new ForbiddenException(
          'ADMIN cannot update ticket details',
        );
      }
  
      if (user.role === UserRole.USER) {
  
        if (ticket.createdBy.id !== user.userId) {
          throw new ForbiddenException(
            'You can update only your own tickets',
          );
        }
      }
  
      if (user.role !== UserRole.USER && user.role !== UserRole.STAFF) {
        throw new ForbiddenException(
          'You do not have permission to update tickets',
        );
      }
  
      if (ticket.status !== TicketStatus.OPEN) {
        throw new ConflictException(
          'Only OPEN tickets can be updated',
        );
      }
    }
  
    // --------------------------------------------------
    // PRIVATE HELPER: RESPONSE MAPPING
    // --------------------------------------------------
  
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