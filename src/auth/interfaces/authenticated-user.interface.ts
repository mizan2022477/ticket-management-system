
import { UserRole } from '../../common/enums/user-role.enum.js';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
}
