import { Body, Controller, Get, HttpCode, Post, Req } from "@nestjs/common";

import { CurrentUser } from "./current-user.decorator.js";
import { AcceptInviteDto } from "./dto/accept-invite.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { RefreshSessionDto } from "./dto/refresh-session.dto.js";
import { RegisterOwnerDto } from "./dto/register-owner.dto.js";
import { Public } from "./public.decorator.js";
import { AuthenticatedUser } from "./auth.types.js";
import { AuthService } from "./auth.service.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post("register-owner")
  registerOwner(@Body() payload: RegisterOwnerDto, @Req() request: RequestLike) {
    return this.authService.registerOwner(payload, request.headers["user-agent"], request.ip);
  }

  @Public()
  @HttpCode(200)
  @Post("login")
  login(@Body() payload: LoginDto, @Req() request: RequestLike) {
    return this.authService.login(payload, request.headers["user-agent"], request.ip);
  }

  @Public()
  @HttpCode(200)
  @Post("refresh")
  refresh(@Body() payload: RefreshSessionDto, @Req() request: RequestLike) {
    return this.authService.refreshSession(payload, request.headers["user-agent"], request.ip);
  }

  @Public()
  @Post("accept-invite")
  acceptInvite(@Body() payload: AcceptInviteDto, @Req() request: RequestLike) {
    return this.authService.acceptInvite(payload, request.headers["user-agent"], request.ip);
  }

  @HttpCode(200)
  @Post("logout")
  logout(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.logout(user.sessionId);
  }

  @Get("me")
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getMe(user);
  }
}

interface RequestLike {
  headers: Record<string, string | undefined>;
  ip?: string;
}

