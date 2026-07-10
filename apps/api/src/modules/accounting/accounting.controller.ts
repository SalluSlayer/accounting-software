import { Body, Controller, Get, Post } from "@nestjs/common";

import { CurrentUser } from "../auth/current-user.decorator.js";
import { AuthenticatedUser } from "../auth/auth.types.js";
import { Roles } from "../auth/roles.decorator.js";
import { CreateAccountDto } from "../foundation/dto/create-account.dto.js";
import { FoundationStateService } from "../foundation/foundation-state.service.js";

@Controller("accounting")
export class AccountingController {
  constructor(private readonly foundationState: FoundationStateService) {}

  @Get("chart-of-accounts")
  @Roles("OWNER_ADMIN", "ACCOUNTANT")
  async getChartOfAccounts(@CurrentUser() user: AuthenticatedUser) {
    return {
      valuationMethod: "weighted-average-cost",
      postingEngine: "double-entry",
      accounts: await this.foundationState.getChartOfAccounts(user.companyId),
    };
  }

  @Post("chart-of-accounts")
  @Roles("OWNER_ADMIN", "ACCOUNTANT")
  addAccount(@CurrentUser() user: AuthenticatedUser, @Body() payload: CreateAccountDto) {
    return this.foundationState.addAccount(user.companyId, payload, user);
  }
}
