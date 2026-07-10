import {
  AccountSummary,
  AuditEvent,
  CompanyProfile,
  FoundationWorkspaceSnapshot,
  WorkspaceMember,
} from "@accounting-software/domain";
import {
  AuditEntityType,
  BusinessType,
  LedgerAccountType,
  MembershipStatus,
} from "@prisma/client";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";

import { AuthenticatedUser } from "../auth/auth.types.js";
import { PrismaService } from "../database/prisma.service.js";
import { CreateAccountDto } from "./dto/create-account.dto.js";
import { CreateFiscalYearDto } from "./dto/create-fiscal-year.dto.js";
import { CreateMemberDto } from "./dto/create-member.dto.js";
import { UpdateCompanyProfileDto } from "./dto/update-company-profile.dto.js";

@Injectable()
export class FoundationStateService {
  constructor(private readonly prisma: PrismaService) {}

  async getWorkspaceSnapshot(companyId: string): Promise<FoundationWorkspaceSnapshot> {
    const [company, members, chartOfAccounts, auditTrail] = await Promise.all([
      this.getCompanyProfile(companyId),
      this.getMembers(companyId),
      this.getChartOfAccounts(companyId),
      this.getAuditTrail(companyId),
    ]);

    return {
      company,
      members,
      chartOfAccounts,
      auditTrail,
    };
  }

  async getCompanyProfile(companyId: string): Promise<CompanyProfile> {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      include: {
        fiscalYears: {
          orderBy: { startsOn: "asc" },
        },
      },
    });

    if (!company) {
      throw new NotFoundException("Company was not found.");
    }

    return {
      legalName: company.legalName,
      tradeName: company.tradeName,
      countryCode: "IN",
      currencyCode: "INR",
      gstin: company.gstin ?? undefined,
      timezone: company.timezone,
      businessType: company.businessType as CompanyProfile["businessType"],
      baseStateCode: company.baseStateCode,
      fiscalYears: company.fiscalYears.map((year) => ({
        label: year.label,
        startsOn: year.startsOn.toISOString().slice(0, 10),
        endsOn: year.endsOn.toISOString().slice(0, 10),
        locked: year.locked,
      })),
    };
  }

  async updateCompanyProfile(companyId: string, payload: UpdateCompanyProfileDto, actor: AuthenticatedUser) {
    const company = await this.prisma.company.update({
      where: { id: companyId },
      data: {
        legalName: payload.legalName,
        tradeName: payload.tradeName,
        gstin: payload.gstin,
        timezone: payload.timezone,
        businessType: payload.businessType as BusinessType,
        baseStateCode: payload.baseStateCode,
      },
    });

    await this.prisma.auditEvent.create({
      data: {
        companyId,
        actorUserId: actor.userId,
        actorName: actor.fullName,
        action: "company.profile.updated",
        entityType: AuditEntityType.company,
        entityId: company.id,
        summary: `Updated company profile for ${company.tradeName}.`,
      },
    });

    return this.getCompanyProfile(companyId);
  }

  async getMembers(companyId: string): Promise<WorkspaceMember[]> {
    const members = await this.prisma.membership.findMany({
      where: { companyId },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    });

    return members.map((member) => ({
      id: member.id,
      fullName: member.fullName,
      email: member.email,
      role: member.role,
      status: member.status === MembershipStatus.ACTIVE ? "active" : "invited",
    }));
  }

  async addMember(companyId: string, payload: CreateMemberDto, actor: AuthenticatedUser) {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const duplicate = await this.prisma.membership.findFirst({
      where: {
        companyId,
        email: normalizedEmail,
      },
    });

    if (duplicate) {
      throw new BadRequestException(`A member with email ${normalizedEmail} already exists.`);
    }

    const membership = await this.prisma.membership.create({
      data: {
        companyId,
        email: normalizedEmail,
        fullName: payload.fullName,
        role: payload.role,
        status: MembershipStatus.INVITED,
        invitedByUserId: actor.userId,
      },
    });

    return {
      id: membership.id,
      fullName: membership.fullName,
      email: membership.email,
      role: membership.role,
      status: "invited" as const,
    };
  }

  async getFiscalYears(companyId: string) {
    const fiscalYears = await this.prisma.fiscalYear.findMany({
      where: { companyId },
      orderBy: { startsOn: "asc" },
    });

    return fiscalYears.map((year) => ({
      label: year.label,
      startsOn: year.startsOn.toISOString().slice(0, 10),
      endsOn: year.endsOn.toISOString().slice(0, 10),
      locked: year.locked,
    }));
  }

  async addFiscalYear(companyId: string, payload: CreateFiscalYearDto, actor: AuthenticatedUser) {
    const overlapping = await this.prisma.fiscalYear.findFirst({
      where: {
        companyId,
        startsOn: { lte: new Date(payload.endsOn) },
        endsOn: { gte: new Date(payload.startsOn) },
      },
    });

    if (overlapping) {
      throw new BadRequestException("The fiscal year overlaps an existing fiscal year.");
    }

    const fiscalYear = await this.prisma.fiscalYear.create({
      data: {
        companyId,
        label: payload.label,
        startsOn: new Date(payload.startsOn),
        endsOn: new Date(payload.endsOn),
        locked: payload.locked,
      },
    });

    await this.prisma.auditEvent.create({
      data: {
        companyId,
        actorUserId: actor.userId,
        actorName: actor.fullName,
        action: "fiscal-year.created",
        entityType: AuditEntityType.fiscal_year,
        entityId: fiscalYear.id,
        summary: `Added ${fiscalYear.label} covering ${payload.startsOn} to ${payload.endsOn}.`,
      },
    });

    return {
      label: fiscalYear.label,
      startsOn: fiscalYear.startsOn.toISOString().slice(0, 10),
      endsOn: fiscalYear.endsOn.toISOString().slice(0, 10),
      locked: fiscalYear.locked,
    };
  }

  async getChartOfAccounts(companyId: string): Promise<AccountSummary[]> {
    const accounts = await this.prisma.account.findMany({
      where: { companyId },
      orderBy: { code: "asc" },
    });

    return accounts.map((account) => ({
      id: account.id,
      code: account.code,
      name: account.name,
      type: account.type as AccountSummary["type"],
      parentCode: account.parentCode ?? undefined,
      gstRelevant: account.gstRelevant,
      system: account.system,
      active: account.active,
    }));
  }

  async addAccount(companyId: string, payload: CreateAccountDto, actor: AuthenticatedUser): Promise<AccountSummary> {
    const duplicate = await this.prisma.account.findFirst({
      where: {
        companyId,
        code: payload.code,
      },
    });

    if (duplicate) {
      throw new BadRequestException(`Account code ${payload.code} already exists.`);
    }

    const account = await this.prisma.account.create({
      data: {
        companyId,
        code: payload.code,
        name: payload.name,
        type: payload.type as LedgerAccountType,
        parentCode: payload.parentCode,
        gstRelevant: payload.gstRelevant,
        system: false,
        active: true,
      },
    });

    await this.prisma.auditEvent.create({
      data: {
        companyId,
        actorUserId: actor.userId,
        actorName: actor.fullName,
        action: "account.created",
        entityType: AuditEntityType.account,
        entityId: account.id,
        summary: `Created ledger account ${account.code} ${account.name}.`,
      },
    });

    return {
      id: account.id,
      code: account.code,
      name: account.name,
      type: account.type as AccountSummary["type"],
      parentCode: account.parentCode ?? undefined,
      gstRelevant: account.gstRelevant,
      system: account.system,
      active: account.active,
    };
  }

  async getAuditTrail(companyId: string): Promise<AuditEvent[]> {
    const events = await this.prisma.auditEvent.findMany({
      where: { companyId },
      orderBy: { occurredAt: "desc" },
      take: 50,
    });

    return events.map((event) => ({
      id: event.id,
      occurredAt: event.occurredAt.toISOString(),
      actorName: event.actorName,
      action: event.action,
      entityType: this.toDomainAuditEntityType(event.entityType),
      entityId: event.entityId,
      summary: event.summary,
    }));
  }

  private toDomainAuditEntityType(
    entityType: AuditEntityType,
  ): AuditEvent["entityType"] {
    switch (entityType) {
      case AuditEntityType.company:
        return "company";
      case AuditEntityType.member:
        return "member";
      case AuditEntityType.fiscal_year:
        return "fiscal-year";
      case AuditEntityType.account:
        return "account";
    }
  }
}
