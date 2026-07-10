import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { FoundationModule } from "../foundation/foundation.module.js";
import { CompanyController } from "./company.controller.js";

@Module({
  imports: [FoundationModule, AuthModule],
  controllers: [CompanyController],
})
export class CompanyModule {}
