import { BusinessRole } from "@accounting-software/domain";
import { SetMetadata } from "@nestjs/common";

export const ROLES_KEY = "roles";
export const Roles = (...roles: BusinessRole[]) => SetMetadata(ROLES_KEY, roles);

