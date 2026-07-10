import { Controller, Get } from "@nestjs/common";
import { accountingModules, businessRoles, v1DeliveryPhases } from "@accounting-software/domain";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { Public } from "../auth/public.decorator.js";
import { Roles } from "../auth/roles.decorator.js";
import { AuthenticatedUser } from "../auth/auth.types.js";
import { FoundationStateService } from "./foundation-state.service.js";

@Controller("foundation")
export class FoundationController {
  constructor(private readonly foundationState: FoundationStateService) {}

  @Public()
  @Get("overview")
  getOverview() {
    return {
      scope: {
        businessRoles,
        accountingModules,
      },
      phases: v1DeliveryPhases,
      defaults: {
        region: "India",
        currency: "INR",
        inventoryValuation: "weighted-average-cost",
        architecture: "modular-node-core-with-fastapi-assist-boundary",
      },
    };
  }

  @Get("workspace")
  @Roles("OWNER_ADMIN", "ACCOUNTANT")
  getWorkspace(@CurrentUser() user: AuthenticatedUser) {
    return this.foundationState.getWorkspaceSnapshot(user.companyId);
  }
}
