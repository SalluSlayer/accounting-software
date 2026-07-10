import { IsString, Matches, MinLength } from "class-validator";

export class AcceptInviteDto {
  @IsString()
  inviteToken!: string;

  @IsString()
  @Matches(/.+@.+\..+/)
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  fullName!: string;
}
