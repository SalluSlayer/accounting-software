import { Controller, Get } from "@nestjs/common";

import { CurrentUser } from "../auth/current-user.decorator.js";
import { AuthenticatedUser } from "../auth/auth.types.js";
import { Roles } from "../auth/roles.decorator.js";
import { FoundationStateService } from "../foundation/foundation-state.service.js";

@Controller("audit")
export class AuditController {
  constructor(private readonly foundationState: FoundationStateService) {}

  @Get("events")
  @Roles("OWNER_ADMIN", "ACCOUNTANT")
  getEvents(@CurrentUser() user: AuthenticatedUser) {
    return this.foundationState.getAuditTrail(user.companyId);
  }
}
