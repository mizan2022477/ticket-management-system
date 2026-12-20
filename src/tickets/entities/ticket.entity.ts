import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    RelationId,
    Index,
  } from 'typeorm';
  
  import { User } from '../../users/entities/user.entity.js';
  import { TicketPriority } from '../../common/enums/ticket-priority.enum.js';
  import { TicketStatus } from '../../common/enums/ticket-status.enum.js';
  
  @Entity('tickets')
  @Index('IDX_TICKETS_CREATED_BY', ['createdBy'])
  export class Ticket {
  
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({
      type: 'varchar',
      length: 200,
    })
    subject: string;
  
    @Column({
      type: 'text',
    })
    description: string;
  
    @Column({
      type: 'enum',
      enum: TicketPriority,
      default: TicketPriority.MEDIUM,
    })
    priority: TicketPriority;
  
    @Column({
      type: 'enum',
      enum: TicketStatus,
      default: TicketStatus.OPEN,
    })
    status: TicketStatus;
  
    @ManyToOne(
      () => User,
      {
        nullable: false,
        onDelete: 'RESTRICT',
      },
    )
    @JoinColumn({
      name: 'created_by_id',
    })
    createdBy: User;
  
    // Exposes the related user's ID without loading another column.
    @RelationId((ticket: Ticket) => ticket.createdBy)
    createdById: string;
  
    @CreateDateColumn({
      name: 'created_at',
      type: 'timestamptz',
    })
    createdAt: Date;
  
    @UpdateDateColumn({
      name: 'updated_at',
      type: 'timestamptz',
    })
    updatedAt: Date;
  }