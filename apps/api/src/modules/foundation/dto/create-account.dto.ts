import { ledgerAccountTypes } from "@accounting-software/domain";
import { IsBoolean, IsIn, IsOptional, IsString, Length, Matches } from "class-validator";

export class CreateAccountDto {
  @Matches(/^[0-9]{4}$/)
  code!: string;

  @IsString()
  @Length(2, 120)
  name!: string;

  @IsIn(ledgerAccountTypes)
  type!: (typeof ledgerAccountTypes)[number];

  @IsOptional()
  @Matches(/^[0-9]{4}$/)
  parentCode?: string;

  @IsBoolean()
  gstRelevant!: boolean;
}

