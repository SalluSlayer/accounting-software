import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { AccountingModule } from "./modules/accounting/accounting.module.js";
import { AuditModule } from "./modules/audit/audit.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { CompanyModule } from "./modules/company/company.module.js";
import { DatabaseModule } from "./modules/database/database.module.js";
import { FoundationModule } from "./modules/foundation/foundation.module.js";
import { HealthModule } from "./modules/health/health.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ["../../.env", ".env"],
    }),
    DatabaseModule,
    AuthModule,
    HealthModule,
    FoundationModule,
    CompanyModule,
    AccountingModule,
    AuditModule,
  ],
})
export class AppModule {}
