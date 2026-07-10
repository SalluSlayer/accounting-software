import { IsBoolean, IsISO8601, IsString, Length } from "class-validator";

export class CreateFiscalYearDto {
  @IsString()
  @Length(4, 40)
  label!: string;

  @IsISO8601()
  startsOn!: string;

  @IsISO8601()
  endsOn!: string;

  @IsBoolean()
  locked!: boolean;
}

