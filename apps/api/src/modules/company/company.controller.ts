import { Body, Controller, Get, Post, Put } from "@nestjs/common";

import { CurrentUser } from "../auth/current-user.decorator.js";
import { AuthenticatedUser } from "../auth/auth.types.js";
import { AuthService } from "../auth/auth.service.js";
import { Roles } from "../auth/roles.decorator.js";
import { CreateFiscalYearDto } from "../foundation/dto/create-fiscal-year.dto.js";
import { CreateMemberDto } from "../foundation/dto/create-member.dto.js";
import { UpdateCompanyProfileDto } from "../foundation/dto/update-company-profile.dto.js";
import { FoundationStateService } from "../foundation/foundation-state.service.js";

@Controller("company")
export class CompanyController {
  constructor(
    private readonly foundationState: FoundationStateService,
    private readonly authService: AuthService,
  ) {}

  @Get("profile")
  @Roles("OWNER_ADMIN", "ACCOUNTANT")
  getProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.foundationState.getCompanyProfile(user.companyId);
  }

  @Put("profile")
  @Roles("OWNER_ADMIN")
  updateProfile(@CurrentUser() user: AuthenticatedUser, @Body() payload: UpdateCompanyProfileDto) {
    return this.foundationState.updateCompanyProfile(user.companyId, payload, user);
  }

  @Get("members")
  @Roles("OWNER_ADMIN", "ACCOUNTANT")
  getMembers(@CurrentUser() user: AuthenticatedUser) {
    return this.foundationState.getMembers(user.companyId);
  }

  @Post("members")
  @Roles("OWNER_ADMIN")
  async addMember(@CurrentUser() user: AuthenticatedUser, @Body() payload: CreateMemberDto) {
    const member = await this.foundationState.addMember(user.companyId, payload, user);
    const invite = await this.authService.createInvite(user.companyId, user, member.id);
    return {
      member,
      invite,
    };
  }

  @Get("fiscal-years")
  @Roles("OWNER_ADMIN", "ACCOUNTANT")
  getFiscalYears(@CurrentUser() user: AuthenticatedUser) {
    return this.foundationState.getFiscalYears(user.companyId);
  }

  @Post("fiscal-years")
  @Roles("OWNER_ADMIN")
  addFiscalYear(@CurrentUser() user: AuthenticatedUser, @Body() payload: CreateFiscalYearDto) {
    return this.foundationState.addFiscalYear(user.companyId, payload, user);
  }
}
