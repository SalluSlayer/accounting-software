import { IsEmail, IsIn, IsString, Length } from "class-validator";
import { businessRoles } from "@accounting-software/domain";

export class CreateMemberDto {
  @IsString()
  @Length(2, 100)
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsIn(businessRoles)
  role!: (typeof businessRoles)[number];
}

