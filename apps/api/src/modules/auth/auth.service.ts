import {
  BusinessRole,
  defaultChartOfAccounts,
} from "@accounting-software/domain";
import {
  AuditEntityType,
  BusinessType,
  MembershipStatus,
} from "@prisma/client";
import { compare, hash } from "bcryptjs";
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomBytes, createHash } from "node:crypto";
import { SignOptions, sign, verify } from "jsonwebtoken";

import { PrismaService } from "../database/prisma.service.js";
import { AcceptInviteDto } from "./dto/accept-invite.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { RefreshSessionDto } from "./dto/refresh-session.dto.js";
import { RegisterOwnerDto } from "./dto/register-owner.dto.js";
import { AccessTokenPayload, AuthenticatedUser } from "./auth.types.js";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async registerOwner(payload: RegisterOwnerDto, userAgent?: string, ipAddress?: string) {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const existingUser = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new BadRequestException("An account with that email already exists.");
    }

    const passwordHash = await hash(payload.password, 10);
    const fiscalYearLabel = this.buildInitialFiscalYearLabel();
    const fiscalYearWindow = this.buildInitialFiscalYearWindow();

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: payload.fullName,
          email: normalizedEmail,
          passwordHash,
        },
      });

      const company = await tx.company.create({
        data: {
          legalName: payload.legalName,
          tradeName: payload.tradeName,
          gstin: payload.gstin,
          timezone: payload.timezone,
          businessType: payload.businessType as BusinessType,
          baseStateCode: payload.baseStateCode,
        },
      });

      const membership = await tx.membership.create({
        data: {
          companyId: company.id,
          userId: user.id,
          fullName: payload.fullName,
          email: normalizedEmail,
          role: "OWNER_ADMIN",
          status: "ACTIVE",
          acceptedAt: new Date(),
        },
      });

      await tx.fiscalYear.create({
        data: {
          companyId: company.id,
          label: fiscalYearLabel,
          startsOn: fiscalYearWindow.startsOn,
          endsOn: fiscalYearWindow.endsOn,
          locked: false,
        },
      });

      await tx.account.createMany({
        data: defaultChartOfAccounts.map((account) => ({
          companyId: company.id,
          code: account.code,
          name: account.name,
          type: account.type,
          parentCode: account.parentCode,
          gstRelevant: account.gstRelevant ?? false,
          system: true,
          active: true,
        })),
      });

      await tx.auditEvent.createMany({
        data: [
          {
            companyId: company.id,
            actorUserId: user.id,
            actorName: user.fullName,
            action: "company.seeded",
            entityType: AuditEntityType.company,
            entityId: company.id,
            summary: "Created the initial company workspace.",
          },
          {
            companyId: company.id,
            actorUserId: user.id,
            actorName: user.fullName,
            action: "chart.seeded",
            entityType: AuditEntityType.account,
            entityId: company.id,
            summary: "Seeded the default chart of accounts.",
          },
        ],
      });

      return { user, company, membership };
    });

    return this.createSessionBundle(result, userAgent, ipAddress);
  }

  async login(payload: LoginDto, userAgent?: string, ipAddress?: string) {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        membership: {
          include: {
            company: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const passwordMatches = await compare(payload.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    if (!user.membership || user.membership.status !== MembershipStatus.ACTIVE) {
      throw new UnauthorizedException("This user does not have an active company membership.");
    }

    return this.createSessionBundle(
      {
        user,
        membership: user.membership,
        company: user.membership.company,
      },
      userAgent,
      ipAddress,
    );
  }

  async acceptInvite(payload: AcceptInviteDto, userAgent?: string, ipAddress?: string) {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const tokenHash = this.hashOpaqueToken(payload.inviteToken);

    const invite = await this.prisma.inviteToken.findUnique({
      where: { tokenHash },
      include: {
        membership: {
          include: {
            company: true,
          },
        },
      },
    });

    if (!invite || invite.acceptedAt || invite.expiresAt < new Date()) {
      throw new UnauthorizedException("The invite token is invalid or has expired.");
    }

    if (invite.membership.email.toLowerCase() !== normalizedEmail) {
      throw new UnauthorizedException("Invite email does not match.");
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        membership: true,
      },
    });

    if (existingUser?.membership && existingUser.membership.companyId !== invite.membership.companyId) {
      throw new BadRequestException("This account is already linked to a different company.");
    }

    const passwordHash = await hash(payload.password, 10);

    const result = await this.prisma.$transaction(async (tx) => {
      const user =
        existingUser ??
        (await tx.user.create({
          data: {
            fullName: payload.fullName,
            email: normalizedEmail,
            passwordHash,
          },
        }));

      if (existingUser) {
        await tx.user.update({
          where: { id: existingUser.id },
          data: {
            fullName: payload.fullName,
            passwordHash,
          },
        });
      }

      const membership = await tx.membership.update({
        where: { id: invite.membershipId },
        data: {
          userId: user.id,
          fullName: payload.fullName,
          status: "ACTIVE",
          acceptedAt: new Date(),
        },
      });

      await tx.inviteToken.update({
        where: { id: invite.id },
        data: {
          acceptedAt: new Date(),
        },
      });

      await tx.auditEvent.create({
        data: {
          companyId: invite.membership.companyId,
          actorUserId: user.id,
          actorName: payload.fullName,
          action: "member.accepted-invite",
          entityType: AuditEntityType.member,
          entityId: membership.id,
          summary: `${payload.fullName} joined the company as ${membership.role}.`,
        },
      });

      return {
        user: {
          ...user,
          fullName: payload.fullName,
        },
        membership,
        company: invite.membership.company,
      };
    });

    return this.createSessionBundle(result, userAgent, ipAddress);
  }

  async refreshSession(payload: RefreshSessionDto, userAgent?: string, ipAddress?: string) {
    const decoded = this.verifyRefreshToken(payload.refreshToken);
    const session = await this.prisma.session.findUnique({
      where: { id: decoded.sessionId },
      include: {
        user: true,
        membership: true,
        company: true,
      },
    });

    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      throw new UnauthorizedException("Session is invalid or expired.");
    }

    const refreshTokenHash = this.hashOpaqueToken(payload.refreshToken);
    if (refreshTokenHash !== session.refreshTokenHash) {
      throw new UnauthorizedException("Refresh token mismatch.");
    }

    await this.prisma.session.update({
      where: { id: session.id },
      data: {
        lastUsedAt: new Date(),
        userAgent,
        ipAddress,
      },
    });

    return this.issueTokensForSession(
      {
        user: session.user,
        membership: session.membership,
        company: session.company,
      },
      session.id,
    );
  }

  async logout(sessionId: string) {
    await this.prisma.session.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });

    return { success: true };
  }

  async verifyAccessToken(token: string): Promise<AuthenticatedUser> {
    const secret = this.requireConfig("JWT_ACCESS_SECRET");

    let payload: AccessTokenPayload;
    try {
      payload = verify(token, secret) as AccessTokenPayload;
    } catch {
      throw new UnauthorizedException("Access token is invalid.");
    }

    const session = await this.prisma.session.findUnique({
      where: { id: payload.sessionId },
      include: {
        user: true,
        membership: true,
      },
    });

    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      throw new UnauthorizedException("Session is no longer active.");
    }

    if (session.userId !== payload.sub || session.membershipId !== payload.membershipId) {
      throw new UnauthorizedException("Session context mismatch.");
    }

    return {
      userId: payload.sub,
      membershipId: payload.membershipId,
      companyId: payload.companyId,
      role: payload.role,
      email: payload.email,
      fullName: payload.fullName,
      sessionId: payload.sessionId,
    };
  }

  async getMe(user: AuthenticatedUser) {
    const membership = await this.prisma.membership.findUnique({
      where: { id: user.membershipId },
      include: {
        company: true,
      },
    });

    if (!membership) {
      throw new UnauthorizedException("Membership no longer exists.");
    }

    return {
      user: {
        id: user.userId,
        fullName: user.fullName,
        email: user.email,
      },
      membership: {
        id: membership.id,
        role: membership.role,
        status: membership.status,
      },
      company: {
        id: membership.company.id,
        legalName: membership.company.legalName,
        tradeName: membership.company.tradeName,
      },
    };
  }

  private async createSessionBundle(
    context: {
      user: { id: string; fullName: string; email: string };
      membership: { id: string; role: BusinessRole; companyId: string };
      company: { id: string };
    },
    userAgent?: string,
    ipAddress?: string,
  ) {
    const refreshTtlDays = Number(this.configService.get("JWT_REFRESH_TTL_DAYS") ?? 14);
    const expiresAt = new Date(Date.now() + refreshTtlDays * 24 * 60 * 60 * 1000);

    const session = await this.prisma.session.create({
      data: {
        userId: context.user.id,
        companyId: context.company.id,
        membershipId: context.membership.id,
        refreshTokenHash: "pending",
        expiresAt,
        userAgent,
        ipAddress,
      },
    });

    const refreshTokenPlain = this.generateRefreshToken(session.id);
    await this.prisma.session.update({
      where: { id: session.id },
      data: {
        refreshTokenHash: this.hashOpaqueToken(refreshTokenPlain),
      },
    });

    return this.issueTokensForSession(context, session.id, refreshTokenPlain);
  }

  private async issueTokensForSession(
    context: {
      user: { id: string; fullName: string; email: string };
      membership: { id: string; role: BusinessRole; companyId: string };
      company: { id: string };
    },
    sessionId: string,
    refreshTokenOverride?: string,
  ) {
    const accessSecret = this.requireConfig("JWT_ACCESS_SECRET");
    const accessTtlMinutes = Number(this.configService.get("JWT_ACCESS_TTL_MINUTES") ?? 15);
    const accessPayload: AccessTokenPayload = {
      sub: context.user.id,
      membershipId: context.membership.id,
      companyId: context.company.id,
      role: context.membership.role,
      email: context.user.email,
      fullName: context.user.fullName,
      sessionId,
    };

    const accessToken = sign(accessPayload, accessSecret, {
      expiresIn: `${accessTtlMinutes}m`,
    } satisfies SignOptions);

    let refreshToken = refreshTokenOverride;
    if (!refreshToken) {
      refreshToken = this.generateRefreshToken(sessionId);
      await this.prisma.session.update({
        where: { id: sessionId },
        data: {
          refreshTokenHash: this.hashOpaqueToken(refreshToken),
        },
      });
    }

    return {
      accessToken,
      refreshToken,
      session: {
        sessionId,
        companyId: context.company.id,
        membershipId: context.membership.id,
        role: context.membership.role,
      },
      user: {
        id: context.user.id,
        fullName: context.user.fullName,
        email: context.user.email,
      },
    };
  }

  private verifyRefreshToken(refreshToken: string) {
    const secret = this.requireConfig("JWT_REFRESH_SECRET");
    try {
      return verify(refreshToken, secret) as { sessionId: string };
    } catch {
      throw new UnauthorizedException("Refresh token is invalid.");
    }
  }

  private generateRefreshToken(sessionId: string) {
    const payload = {
      nonce: randomBytes(24).toString("hex"),
      sessionId,
    };

    return sign(payload, this.requireConfig("JWT_REFRESH_SECRET"), {
      expiresIn: `${Number(this.configService.get("JWT_REFRESH_TTL_DAYS") ?? 14)}d`,
    });
  }

  private hashOpaqueToken(value: string) {
    return createHash("sha256").update(value).digest("hex");
  }

  async createInvite(companyId: string, actor: AuthenticatedUser, membershipId: string) {
    const membership = await this.prisma.membership.findFirst({
      where: {
        id: membershipId,
        companyId,
      },
    });

    if (!membership || membership.status !== MembershipStatus.INVITED) {
      throw new BadRequestException("Invite can only be issued for an invited membership.");
    }

    const inviteTokenPlain = randomBytes(32).toString("hex");
    const inviteTokenHash = this.hashOpaqueToken(inviteTokenPlain);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.prisma.inviteToken.upsert({
      where: { membershipId },
      create: {
        membershipId,
        tokenHash: inviteTokenHash,
        expiresAt,
      },
      update: {
        tokenHash: inviteTokenHash,
        expiresAt,
        acceptedAt: null,
      },
    });

    await this.prisma.auditEvent.create({
      data: {
        companyId,
        actorUserId: actor.userId,
        actorName: actor.fullName,
        action: "member.invited",
        entityType: AuditEntityType.member,
        entityId: membership.id,
        summary: `Invited ${membership.fullName} as ${membership.role}.`,
      },
    });

    return {
      inviteToken: inviteTokenPlain,
      expiresAt,
    };
  }

  private buildInitialFiscalYearWindow() {
    const now = new Date();
    const year = now.getUTCMonth() >= 3 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
    return {
      startsOn: new Date(Date.UTC(year, 3, 1)),
      endsOn: new Date(Date.UTC(year + 1, 2, 31)),
    };
  }

  private buildInitialFiscalYearLabel() {
    const { startsOn, endsOn } = this.buildInitialFiscalYearWindow();
    return `FY ${startsOn.getUTCFullYear()}-${String(endsOn.getUTCFullYear()).slice(-2)}`;
  }

  private requireConfig(key: string) {
    const value = this.configService.get<string>(key);
    if (!value) {
      throw new Error(`Missing required configuration: ${key}`);
    }

    return value;
  }
}
