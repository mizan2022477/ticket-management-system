
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
  } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum.js';
  
  
  @Entity('users')
  @Index('IDX_USERS_EMAIL_UNIQUE', ['email'], { unique: true })
  export class User {
  
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({
      name: 'full_name',
      type: 'varchar',
      length: 150,
    })
    fullName: string;
  
    @Column({
      type: 'varchar',
      length: 254,
    })
    email: string;
  
    @Column({
      name: 'password_hash',
      type: 'varchar',
      select: false,
    })
    passwordHash: string;
  
    @Column({
      type: 'enum',
      enum: UserRole,
      default: UserRole.USER,
    })
    role: UserRole;
  
    @Column({
      name: 'is_active',
      type: 'boolean',
      default: true,
    })
    isActive: boolean;
  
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
  