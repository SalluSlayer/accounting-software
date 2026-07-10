import { BusinessRole } from "@accounting-software/domain";

export interface AuthenticatedUser {
  userId: string;
  membershipId: string;
  companyId: string;
  role: BusinessRole;
  email: string;
  fullName: string;
  sessionId: string;
}

export interface AccessTokenPayload {
  sub: string;
  membershipId: string;
  companyId: string;
  role: BusinessRole;
  email: string;
  fullName: string;
  sessionId: string;
}

