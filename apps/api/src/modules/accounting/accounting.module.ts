import { Module } from "@nestjs/common";

import { FoundationModule } from "../foundation/foundation.module.js";
import { AccountingController } from "./accounting.controller.js";

@Module({
  imports: [FoundationModule],
  controllers: [AccountingController],
})
export class AccountingModule {}
