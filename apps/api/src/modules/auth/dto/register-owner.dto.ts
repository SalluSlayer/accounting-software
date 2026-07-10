import { IsIn, IsOptional, IsString, Length, Matches, MinLength } from "class-validator";

export class RegisterOwnerDto {
  @IsString()
  @Length(2, 100)
  fullName!: string;

  @IsString()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  @Length(2, 120)
  legalName!: string;

  @IsString()
  @Length(2, 120)
  tradeName!: string;

  @IsOptional()
  @Matches(/^[0-9A-Z]{15}$/)
  gstin?: string;

  @IsString()
  timezone!: string;

  @IsIn(["goods", "services", "mixed"])
  businessType!: "goods" | "services" | "mixed";

  @Matches(/^[0-9]{2}$/)
  baseStateCode!: string;
}

